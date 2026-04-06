import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
const port = 3001;

app.use(cors());
app.use(express.json());

let client = null;
let isConnected = false;

async function getClient() {
  if (client && isConnected) return client;

  const token = process.env.SUPABASE_ACCESS_TOKEN;
  if (!token) {
    throw new Error('SUPABASE_ACCESS_TOKEN is missing in server/.env');
  }

  const transport = new StdioClientTransport({
    command: 'npx',
    args: ['-y', '@supabase/mcp-server-supabase@latest', '--access-token', token],
    env: {
      ...process.env
    }
  });

  client = new Client(
    { name: 'novabuild-mcp-proxy', version: '1.0.0' },
    { capabilities: {} }
  );

  console.log('Connecting to Supabase MCP using master token...');
  await client.connect(transport);
  isConnected = true;
  console.log('Successfully connected to Supabase MCP.');
  
  return client;
}

app.post('/api/mcp/create-backend', async (req, res) => {
  try {
    const c = await getClient();
    
    // 1. Get orgs
    const orgsRes = await c.callTool({ name: 'list_organizations', arguments: {} });
    let orgs = [];
    if (orgsRes.content?.[0]?.text) {
      const parsed = JSON.parse(orgsRes.content[0].text);
      orgs = parsed.organizations || [];
    }
    if (!orgs || orgs.length === 0) {
      throw new Error('No Supabase organizations found on this token.');
    }
    const orgId = orgs[0].id; // Use first org

    // 2. Get Cost
    const costRes = await c.callTool({ 
      name: 'get_cost', 
      arguments: { type: 'project', organization_id: orgId }
    });
    const costTxt = costRes.content?.[0]?.text || '{}';
    console.log('Cost logic response:', costTxt);
    
    // Parse the amount directly from JSON
    const parsedCost = JSON.parse(costTxt);
    const amount = parsedCost.amount || 0;
    
    let confirmCostId = '';
    const confirmRes = await c.callTool({
      name: 'confirm_cost',
      arguments: { type: 'project', recurrence: 'monthly', amount }
    });
    const confirmText = confirmRes.content?.[0]?.text || '';
    const parsedConfirm = JSON.parse(confirmText);
    confirmCostId = parsedConfirm.confirmation_id || parsedConfirm.id || parsedConfirm.confirm_cost_id || parsedConfirm.confirm_id;
    if (!confirmCostId) throw new Error(`Could not extract confirmation_id from: ${confirmText}`);
    console.log('Got confirm cost id:', confirmCostId);

    // 3. Create Project
    const name = `novabuild-${Date.now()}`;
    const createRes = await c.callTool({
      name: 'create_project',
      arguments: {
         name,
         region: 'us-west-1',
         organization_id: orgId,
         confirm_cost_id: confirmCostId
      }
    });
    
    // The createRes gives us the Project ID
    let projectId = '';
    const createText = createRes.content?.[0]?.text || '';
    if (createText.includes('{')) {
      const parsed = JSON.parse(createText);
      projectId = parsed.id || parsed.project_id || parsed.ref || parsed.project_ref;
    } else if (createText.includes('id:')) {
      const match = createText.match(/id:\s*(\S+)/);
      if (match) projectId = match[1];
    } else {
      projectId = createText.trim();
    }

    if (!projectId) {
      throw new Error(`Failed to extract project ID from creation response: ${createText}`);
    }

    // 4. Poll for active state
    console.log(`Waiting for project ${projectId} to initialize...`);
    let active = false;
    for (let i = 0; i < 30; i++) {
      await new Promise(r => setTimeout(r, 10000));
      const getRes = await c.callTool({
        name: 'get_project',
        arguments: { id: projectId }
      });
      const getTxt = getRes.content?.[0]?.text || '';
      console.log(`Polling status:`, getTxt);
      if (getTxt.toLowerCase().includes('active') || getTxt.toLowerCase().includes('active_healthy')) {
        active = true;
        break;
      }
    }

    // 5. Fetch keys
    const keysRes = await c.callTool({
      name: 'get_publishable_keys',
      arguments: { project_id: projectId }
    });
    const urlRes = await c.callTool({
      name: 'get_project_url',
      arguments: { project_id: projectId }
    });
    
    let supabaseUrl = urlRes.content?.[0]?.text || '';
    if (supabaseUrl.includes('{')) {
       // get_project_url might return JSON config `{ project_url: "..." }`
       const parsedUrl = JSON.parse(supabaseUrl);
       supabaseUrl = parsedUrl.project_url || parsedUrl.url || supabaseUrl;
    }
    
    let supabaseAnonKey = '';
    
    const keysTxt = keysRes.content?.[0]?.text || '';
    try {
      const parsedKeys = JSON.parse(keysTxt);
      const keyObj = Array.isArray(parsedKeys) ? parsedKeys.find(k => k.name === 'anon' || (k.tags && k.tags.includes('anon'))) || parsedKeys[0] : parsedKeys;
      supabaseAnonKey = keyObj.api_key || keyObj.key || keyObj.token;
    } catch {
      supabaseAnonKey = keysTxt; // Failsafe
    }

    res.json({ success: true, supabaseUrl, supabaseAnonKey, projectId });
  } catch (err) {
    console.error('Create backend failed', err);
    res.status(500).json({ error: err.message });
  }
});

// Pass-through tools endpoint for general AI usage
app.post('/api/mcp/tools/:name', async (req, res) => {
  try {
    const c = await getClient();
    const { name } = req.params;
    const result = await c.callTool({
      name,
      arguments: req.body
    });
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(port, () => {
  console.log(`NovaBuild MCP Proxy running on http://localhost:${port}`);
});
