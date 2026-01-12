/**
 * APPLICATION CONFIGURATION
 *
 * This file manages all client and agent configurations.
 * It reads from .env for server settings and client/agent definitions.
 *
 * HOW TO USE:
 * ============
 * 1. Add clients and agents to the CLIENTS and AGENTS objects below
 * 2. Restart the server (npm start)
 * 3. Changes take effect immediately after restart
 *
 * STRUCTURE:
 * - Each CLIENT has: name, password, agents (array of agent IDs)
 * - Each AGENT has: name, sipUri, n8nWebhook (where to get configuration)
 *
 * EXAMPLE:
 * --------
 * const CLIENTS = {
 *   'client-1': {
 *     name: 'Demo Client',
 *     password: 'demo-password',
 *     agents: ['agent-support', 'agent-sales']
 *   }
 * }
 *
 * const AGENTS = {
 *   'agent-support': {
 *     name: 'Support Agent',
 *     sipUri: 'support',
 *     n8nWebhook: 'https://your-n8n.com/webhook/support'
 *   }
 * }
 */

import dotenv from 'dotenv';

dotenv.config();

// ===============================================================================
// CLIENT DEFINITIONS
// ===============================================================================
// Each client has a set of agents they can use
// Add more clients by adding new entries to this object

const CLIENTS = {
  'client-1': {
    name: 'Demo Client',
    password: 'demo-password',
    agents: ['agent-support', 'agent-sales', 'agent-scheduling']
  },

  // EXAMPLE: Add another client
  // 'client-2': {
  //   name: 'Another Company',
  //   password: 'another-password',
  //   agents: ['agent-support', 'agent-sales']
  // }
};

// ===============================================================================
// AGENT DEFINITIONS
// ===============================================================================
// Define all available agents and their configurations
// Each agent points to an n8n webhook that returns the actual Vapi config

const AGENTS = {
  'agent-support': {
    name: 'Salud y Hogar Demo',
    sipUri: 'support',  // This becomes: sip:support@sip.vapi.ai
    n8nWebhook: 'https://n8n.assetel.com/webhook/salud-y-hogar'
  },

  'agent-sales': {
    name: 'Mariana Demo',
    sipUri: 'sales',    // This becomes: sip:sales@sip.vapi.ai
    n8nWebhook: 'https://n8n.assetel.com/webhook/salud-y-hogar'
  },

  'agent-scheduling': {
    name: 'Scheduling Agent',
    sipUri: 'scheduling',
    n8nWebhook: 'https://n8n.assetel.com/webhook/salud-y-hogar'
  },

  // EXAMPLE: Add another agent
  // 'agent-custom': {
  //   name: 'Custom Agent',
  //   sipUri: 'custom',
  //   n8nWebhook: 'https://your-n8n-instance.com/webhook/custom'
  // }
};

// ===============================================================================
// VAPI CONFIGURATION (from .env)
// ===============================================================================

const VAPI_PUBLIC_KEY = process.env.VAPI_PUBLIC_KEY;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const PORT = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || 'development';

// ===============================================================================
// EXPORT
// ===============================================================================

export { CLIENTS, AGENTS, VAPI_PUBLIC_KEY, JWT_SECRET, PORT, NODE_ENV };
