// Vision connector registry — Lane B, 2026-12-25.
// Declarative catalog ONLY: provider groups, OAuth endpoints, FULL-scope
// scope sets, env-var NAMES (never values), and an allowlist of actions.
// Nothing here is "connected" by being listed. A connector is usable only
// when (a) its OAuth app env is seated and Anthony grants consent, or its
// API-key env is seated, and (b) the resulting token lives in the vault /
// env token store (see token-store.js). Provider consent + app review
// govern which full scopes are actually granted; scopeNote says so where
// that bites (Google restricted, Meta permissions, Shopify protected data).
'use strict';

// action tuple: [id, kind('read'|'write'), method, urlTemplate, description]
// urlTemplate {param} placeholders are filled from declared params only,
// encodeURIComponent'd. Permission model (2026-12-26): Allow/Deny only,
// never Ask except money/credit. Owner + non-money = Allow (autonomous when
// provider token seated, else backend_not_seated); unauthenticated = Deny;
// money/credit = Ask; secrets/biometrics/seed = Deny human-only. Enforced
// in core.js executeAction, always.
const A = (id, kind, method, url, description) => ({ id, kind, method, url, description });
const R = (id, method, url, d) => A(id, 'read', method, url, d);
const W = (id, method, url, d) => A(id, 'write', method, url, d);

const google = (scopes) => ({
  auth: 'oauth2', envPrefix: 'GOOGLE', pkce: true,
  authorizeUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
  tokenUrl: 'https://oauth2.googleapis.com/token',
  scopes: ['openid', 'email', 'profile', ...scopes],
  authorizeParams: { access_type: 'offline', prompt: 'consent select_account' },
  scopeNote: 'Google restricted/sensitive scopes need app verification; existing grants keep old scopes until reconnect.',
});
const microsoft = (scopes) => ({
  auth: 'oauth2', envPrefix: 'MICROSOFT', pkce: true,
  authorizeUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/authorize',
  tokenUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/token',
  scopes: ['openid', 'email', 'profile', 'offline_access', ...scopes],
  authorizeParams: { prompt: 'select_account' },
  scopeNote: 'Microsoft delegated permissions; admin consent may be required for some scopes.',
});
const meta = (scopes) => ({
  auth: 'oauth2', envPrefix: 'META',
  authorizeUrl: 'https://www.facebook.com/v21.0/dialog/oauth',
  tokenUrl: 'https://graph.facebook.com/v21.0/oauth/access_token',
  scopes,
  scopeNote: 'Meta permissions need App Review + business verification for non-role users.',
});
const oauth = (envPrefix, authorizeUrl, tokenUrl, scopes, extra = {}) =>
  ({ auth: 'oauth2', envPrefix, authorizeUrl, tokenUrl, scopes, ...extra });
const apiKey = (apiKeyEnv, extra = {}) => ({ auth: 'api_key', apiKeyEnv, scopes: [], ...extra });

const G = 'https://www.googleapis.com/auth/';
const GRAPH = 'https://graph.microsoft.com/v1.0';
const META_G = 'https://graph.facebook.com/v21.0';

const CONNECTORS = [
  // ---- Google group (one GOOGLE OAuth app, per-connector full scopes) ----
  { id: 'gmail', name: 'Gmail', group: 'google', ...google([G + 'gmail.modify', G + 'gmail.send', G + 'gmail.compose', G + 'gmail.labels', G + 'gmail.settings.basic']),
    actions: [R('search', 'GET', 'https://gmail.googleapis.com/gmail/v1/users/me/messages?q={q}', 'Search messages'),
      R('get_message', 'GET', 'https://gmail.googleapis.com/gmail/v1/users/me/messages/{messageId}', 'Read a message'),
      W('send', 'POST', 'https://gmail.googleapis.com/gmail/v1/users/me/messages/send', 'Send email (Allow/Deny; money/credit Ask)'),
      W('modify_labels', 'POST', 'https://gmail.googleapis.com/gmail/v1/users/me/messages/{messageId}/modify', 'Add/remove labels (Allow/Deny; money/credit Ask)')] },
  { id: 'google-calendar', name: 'Google Calendar', group: 'google', ...google([G + 'calendar', G + 'calendar.events']),
    actions: [R('list_events', 'GET', 'https://www.googleapis.com/calendar/v3/calendars/{calendarId}/events', 'List events'),
      W('create_event', 'POST', 'https://www.googleapis.com/calendar/v3/calendars/{calendarId}/events', 'Create event (Allow/Deny; money/credit Ask)'),
      W('delete_event', 'DELETE', 'https://www.googleapis.com/calendar/v3/calendars/{calendarId}/events/{eventId}', 'Delete event (Allow/Deny; money/credit Ask)')] },
  { id: 'google-drive', name: 'Google Drive', group: 'google', ...google([G + 'drive']),
    actions: [R('search', 'GET', 'https://www.googleapis.com/drive/v3/files?q={q}', 'Search files'),
      W('create_folder', 'POST', 'https://www.googleapis.com/drive/v3/files', 'Create folder/file metadata (Allow/Deny; money/credit Ask)'),
      W('share', 'POST', 'https://www.googleapis.com/drive/v3/files/{fileId}/permissions', 'Share file (Allow/Deny; money/credit Ask)')] },
  { id: 'google-docs', name: 'Google Docs', group: 'google', ...google([G + 'documents', G + 'drive']),
    actions: [R('get', 'GET', 'https://docs.googleapis.com/v1/documents/{documentId}', 'Read a doc'),
      W('create', 'POST', 'https://docs.googleapis.com/v1/documents', 'Create doc (Allow/Deny; money/credit Ask)'),
      W('append', 'POST', 'https://docs.googleapis.com/v1/documents/{documentId}:batchUpdate', 'Edit doc (Allow/Deny; money/credit Ask)')] },
  { id: 'google-sheets', name: 'Google Sheets', group: 'google', ...google([G + 'spreadsheets', G + 'drive']),
    actions: [R('get_values', 'GET', 'https://sheets.googleapis.com/v4/spreadsheets/{spreadsheetId}/values/{range}', 'Read values'),
      W('append', 'POST', 'https://sheets.googleapis.com/v4/spreadsheets/{spreadsheetId}/values/{range}:append?valueInputOption=USER_ENTERED', 'Append rows (Allow/Deny; money/credit Ask)'),
      W('create', 'POST', 'https://sheets.googleapis.com/v4/spreadsheets', 'Create spreadsheet (Allow/Deny; money/credit Ask)')] },
  { id: 'google-slides', name: 'Google Slides', group: 'google', ...google([G + 'presentations', G + 'drive']),
    actions: [R('get', 'GET', 'https://slides.googleapis.com/v1/presentations/{presentationId}', 'Read presentation'),
      W('create', 'POST', 'https://slides.googleapis.com/v1/presentations', 'Create presentation (Allow/Deny; money/credit Ask)')] },
  { id: 'google-forms', name: 'Google Forms', group: 'google', ...google([G + 'forms.body', G + 'forms.responses.readonly', G + 'drive']),
    actions: [R('get', 'GET', 'https://forms.googleapis.com/v1/forms/{formId}', 'Read form'),
      R('responses', 'GET', 'https://forms.googleapis.com/v1/forms/{formId}/responses', 'Read responses'),
      W('create', 'POST', 'https://forms.googleapis.com/v1/forms', 'Create form (Allow/Deny; money/credit Ask)')] },
  { id: 'google-contacts', name: 'Google Contacts', group: 'google', ...google([G + 'contacts']),
    actions: [R('search', 'GET', 'https://people.googleapis.com/v1/people:searchContacts?query={q}&readMask=names,emailAddresses,phoneNumbers', 'Search contacts'),
      W('create', 'POST', 'https://people.googleapis.com/v1/people:createContact', 'Create contact (Allow/Deny; money/credit Ask)')] },
  { id: 'google-tasks', name: 'Google Tasks', group: 'google', ...google([G + 'tasks']),
    actions: [R('list', 'GET', 'https://tasks.googleapis.com/tasks/v1/lists/{tasklistId}/tasks', 'List tasks'),
      W('create', 'POST', 'https://tasks.googleapis.com/tasks/v1/lists/{tasklistId}/tasks', 'Create task (Allow/Deny; money/credit Ask)'),
      W('complete', 'PATCH', 'https://tasks.googleapis.com/tasks/v1/lists/{tasklistId}/tasks/{taskId}', 'Update/complete task (Allow/Deny; money/credit Ask)')] },
  { id: 'youtube', name: 'YouTube', group: 'google', ...google([G + 'youtube', G + 'youtube.upload', G + 'youtube.force-ssl']),
    actions: [R('search', 'GET', 'https://www.googleapis.com/youtube/v3/search?part=snippet&q={q}', 'Search videos'),
      R('my_channel', 'GET', 'https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&mine=true', 'My channel'),
      W('update_video', 'PUT', 'https://www.googleapis.com/youtube/v3/videos?part=snippet,status', 'Update video metadata (Allow/Deny; money/credit Ask; upload itself is host-side)')] },

  // ---- Microsoft group ----
  { id: 'outlook', name: 'Outlook Mail', group: 'microsoft', ...microsoft(['Mail.ReadWrite', 'Mail.Send', 'MailboxSettings.ReadWrite']),
    actions: [R('search', 'GET', GRAPH + '/me/messages?$search={q}', 'Search mail'),
      W('send', 'POST', GRAPH + '/me/sendMail', 'Send mail (Allow/Deny; money/credit Ask)'),
      W('move', 'POST', GRAPH + '/me/messages/{messageId}/move', 'Move message (Allow/Deny; money/credit Ask)')] },
  { id: 'microsoft-calendar', name: 'Outlook Calendar', group: 'microsoft', ...microsoft(['Calendars.ReadWrite']),
    actions: [R('list_events', 'GET', GRAPH + '/me/events', 'List events'),
      W('create_event', 'POST', GRAPH + '/me/events', 'Create event (Allow/Deny; money/credit Ask)')] },
  { id: 'onedrive', name: 'OneDrive', group: 'microsoft', ...microsoft(['Files.ReadWrite.All', 'Sites.ReadWrite.All']),
    actions: [R('search', 'GET', GRAPH + '/me/drive/root/search(q=\'{q}\')', 'Search files'),
      W('create_folder', 'POST', GRAPH + '/me/drive/root/children', 'Create folder (Allow/Deny; money/credit Ask)')] },
  { id: 'microsoft-teams', name: 'Microsoft Teams', group: 'microsoft', ...microsoft(['Team.ReadBasic.All', 'Channel.ReadBasic.All', 'ChannelMessage.Read.All', 'ChannelMessage.Send', 'Chat.ReadWrite']),
    actions: [R('list_teams', 'GET', GRAPH + '/me/joinedTeams', 'List joined teams'),
      W('post_message', 'POST', GRAPH + '/teams/{teamId}/channels/{channelId}/messages', 'Post channel message (Allow/Deny; money/credit Ask)')] },
  { id: 'microsoft-contacts', name: 'Microsoft Contacts', group: 'microsoft', ...microsoft(['Contacts.ReadWrite']),
    actions: [R('search', 'GET', GRAPH + '/me/contacts?$search={q}', 'Search contacts'),
      W('create', 'POST', GRAPH + '/me/contacts', 'Create contact (Allow/Deny; money/credit Ask)')] },

  // ---- Meta group ----
  { id: 'facebook', name: 'Facebook Pages', group: 'meta',
    ...meta(['pages_show_list', 'pages_read_engagement', 'pages_manage_posts', 'pages_manage_engagement', 'pages_manage_metadata', 'pages_messaging', 'business_management']),
    actions: [R('my_pages', 'GET', META_G + '/me/accounts', 'List Pages'),
      R('page_posts', 'GET', META_G + '/{pageId}/posts', 'List Page posts'),
      W('page_post', 'POST', META_G + '/{pageId}/feed', 'Publish Page post (Allow/Deny; money/credit Ask)'),
      W('comment', 'POST', META_G + '/{postId}/comments', 'Comment (Allow/Deny; money/credit Ask)')] },
  { id: 'messenger', name: 'Messenger (Page)', group: 'meta',
    ...meta(['pages_messaging', 'pages_manage_metadata', 'pages_show_list']),
    actions: [R('conversations', 'GET', META_G + '/{pageId}/conversations', 'List Page conversations'),
      W('send', 'POST', META_G + '/me/messages', 'Send Page message (Allow/Deny; money/credit Ask; Page token via vault/env)')] },
  { id: 'instagram', name: 'Instagram', group: 'meta',
    auth: 'oauth2', envPrefix: 'INSTAGRAM',
    authorizeUrl: 'https://www.instagram.com/oauth/authorize', tokenUrl: 'https://api.instagram.com/oauth/access_token',
    scopes: ['instagram_business_basic', 'instagram_business_content_publish', 'instagram_business_manage_messages', 'instagram_business_manage_comments', 'instagram_business_manage_insights'],
    scopeNote: 'Instagram Business login; publishing/messaging scopes need Meta App Review.',
    actions: [R('profile', 'GET', 'https://graph.instagram.com/me?fields=id,username', 'Profile'),
      R('media', 'GET', 'https://graph.instagram.com/me/media', 'List media'),
      W('publish_container', 'POST', 'https://graph.instagram.com/me/media', 'Create publish container (Allow/Deny; money/credit Ask)')] },
  { id: 'threads', name: 'Threads', group: 'meta',
    auth: 'oauth2', envPrefix: 'THREADS',
    authorizeUrl: 'https://threads.net/oauth/authorize', tokenUrl: 'https://graph.threads.net/oauth/access_token',
    scopes: ['threads_basic', 'threads_content_publish', 'threads_manage_replies', 'threads_read_replies', 'threads_manage_insights'],
    scopeNote: 'Threads scopes need Meta App Review for non-role users.',
    actions: [R('profile', 'GET', 'https://graph.threads.net/v1.0/me?fields=id,username', 'Profile'),
      W('create_post', 'POST', 'https://graph.threads.net/v1.0/me/threads', 'Create post container (Allow/Deny; money/credit Ask)')] },
  { id: 'whatsapp', name: 'WhatsApp Business', group: 'meta',
    ...meta(['whatsapp_business_messaging', 'whatsapp_business_management', 'business_management']),
    actions: [R('phone_numbers', 'GET', META_G + '/{wabaId}/phone_numbers', 'List phone numbers'),
      W('send', 'POST', META_G + '/{phoneNumberId}/messages', 'Send WhatsApp message (Allow/Deny; money/credit Ask)')] },

  // ---- Dev group ----
  { id: 'github', name: 'GitHub', group: 'dev',
    ...oauth('GITHUB', 'https://github.com/login/oauth/authorize', 'https://github.com/login/oauth/access_token',
      ['read:user', 'user:email', 'repo', 'workflow', 'gist', 'notifications', 'project', 'write:discussion']),
    actions: [R('search_repos', 'GET', 'https://api.github.com/search/repositories?q={q}', 'Search repos'),
      R('list_issues', 'GET', 'https://api.github.com/repos/{owner}/{repo}/issues', 'List issues'),
      W('create_issue', 'POST', 'https://api.github.com/repos/{owner}/{repo}/issues', 'Create issue (Allow/Deny; money/credit Ask)'),
      W('create_comment', 'POST', 'https://api.github.com/repos/{owner}/{repo}/issues/{issueNumber}/comments', 'Comment (Allow/Deny; money/credit Ask)'),
      W('create_pull_request', 'POST', 'https://api.github.com/repos/{owner}/{repo}/pulls', 'Open PR (Allow/Deny; money/credit Ask)')] },
  { id: 'gitlab', name: 'GitLab', group: 'dev',
    ...oauth('GITLAB', 'https://gitlab.com/oauth/authorize', 'https://gitlab.com/oauth/token', ['api', 'read_user', 'read_repository', 'write_repository'], { pkce: true }),
    actions: [R('search_projects', 'GET', 'https://gitlab.com/api/v4/projects?search={q}', 'Search projects'),
      W('create_issue', 'POST', 'https://gitlab.com/api/v4/projects/{projectId}/issues', 'Create issue (Allow/Deny; money/credit Ask)')] },
  { id: 'vercel', name: 'Vercel', group: 'dev', ...apiKey('VERCEL_TOKEN'),
    scopeNote: 'API token scope is set in Vercel account settings; seat token env-only.',
    actions: [R('list_projects', 'GET', 'https://api.vercel.com/v9/projects', 'List projects'),
      R('list_deployments', 'GET', 'https://api.vercel.com/v6/deployments?projectId={projectId}', 'List deployments'),
      W('create_deployment', 'POST', 'https://api.vercel.com/v13/deployments', 'Create deployment (Allow/Deny; money/credit Ask; purchases/upgrades are money: Ask)')] },
  { id: 'supabase', name: 'Supabase', group: 'dev', ...apiKey('SUPABASE_ACCESS_TOKEN'),
    scopeNote: 'Management API personal access token; seat env-only. Service-role keys are project secrets, never connector args.',
    actions: [R('list_projects', 'GET', 'https://api.supabase.com/v1/projects', 'List projects'),
      W('create_project', 'POST', 'https://api.supabase.com/v1/projects', 'Create project (Allow/Deny; money/credit Ask; any DB password is Deny human-only, set by Anthony)')] },
  { id: 'linear', name: 'Linear', group: 'dev',
    ...oauth('LINEAR', 'https://linear.app/oauth/authorize', 'https://api.linear.app/oauth/token', ['read', 'write', 'issues:create', 'comments:create'], { authorizeParams: { prompt: 'consent' } }),
    actions: [R('viewer', 'GET', 'https://api.linear.app/graphql', 'GraphQL read (query in body)'),
      W('create_issue', 'POST', 'https://api.linear.app/graphql', 'GraphQL mutation (Allow/Deny; money/credit Ask)')] },
  { id: 'atlassian', name: 'Jira / Confluence', group: 'dev',
    ...oauth('ATLASSIAN', 'https://auth.atlassian.com/authorize', 'https://auth.atlassian.com/oauth/token',
      ['read:jira-work', 'write:jira-work', 'read:confluence-content.all', 'write:confluence-content', 'offline_access'],
      { authorizeParams: { audience: 'api.atlassian.com', prompt: 'consent' } }),
    actions: [R('search_issues', 'GET', 'https://api.atlassian.com/ex/jira/{cloudId}/rest/api/3/search?jql={jql}', 'Search Jira issues'),
      W('create_issue', 'POST', 'https://api.atlassian.com/ex/jira/{cloudId}/rest/api/3/issue', 'Create Jira issue (Allow/Deny; money/credit Ask)')] },
  { id: 'huggingface', name: 'Hugging Face', group: 'dev', ...apiKey('HF_TOKEN'),
    scopeNote: 'Token role (read/write) set in HF settings; seat env-only. No model source/labels touched by this connector.',
    actions: [R('whoami', 'GET', 'https://huggingface.co/api/whoami-v2', 'Token owner'),
      R('search_models', 'GET', 'https://huggingface.co/api/models?search={q}', 'Search models (catalog read only)')] },

  // ---- Productivity / comms group ----
  { id: 'notion', name: 'Notion', group: 'productivity',
    ...oauth('NOTION', 'https://api.notion.com/v1/oauth/authorize', 'https://api.notion.com/v1/oauth/token', [],
      { authorizeParams: { owner: 'user' }, tokenAuth: 'basic', scopeNote: 'Notion grants are workspace/page capabilities chosen at consent, not scope strings.' }),
    actions: [R('search', 'POST', 'https://api.notion.com/v1/search', 'Search workspace'),
      W('create_page', 'POST', 'https://api.notion.com/v1/pages', 'Create page (Allow/Deny; money/credit Ask)'),
      W('append_blocks', 'PATCH', 'https://api.notion.com/v1/blocks/{blockId}/children', 'Append blocks (Allow/Deny; money/credit Ask)')] },
  { id: 'slack', name: 'Slack', group: 'productivity',
    ...oauth('SLACK', 'https://slack.com/oauth/v2/authorize', 'https://slack.com/api/oauth.v2.access',
      ['channels:read', 'channels:history', 'channels:manage', 'groups:read', 'groups:history', 'chat:write', 'chat:write.public', 'files:read', 'files:write', 'reactions:read', 'reactions:write', 'users:read', 'im:read', 'im:write', 'search:read']),
    actions: [R('list_channels', 'GET', 'https://slack.com/api/conversations.list', 'List channels'),
      R('history', 'GET', 'https://slack.com/api/conversations.history?channel={channelId}', 'Channel history'),
      W('post', 'POST', 'https://slack.com/api/chat.postMessage', 'Post message (Allow/Deny; money/credit Ask)'),
      W('create_channel', 'POST', 'https://slack.com/api/conversations.create', 'Create channel (Allow/Deny; money/credit Ask)')] },
  { id: 'discord', name: 'Discord', group: 'productivity',
    ...oauth('DISCORD', 'https://discord.com/oauth2/authorize', 'https://discord.com/api/oauth2/token',
      ['identify', 'email', 'guilds', 'guilds.join', 'bot', 'applications.commands'],
      { scopeNote: 'Bot actions need the bot token (env/vault), user OAuth alone cannot post as the bot.' }),
    actions: [R('my_guilds', 'GET', 'https://discord.com/api/v10/users/@me/guilds', 'List guilds'),
      W('post_message', 'POST', 'https://discord.com/api/v10/channels/{channelId}/messages', 'Post message (Allow/Deny; money/credit Ask; bot token)')] },
  { id: 'zoom', name: 'Zoom', group: 'productivity',
    ...oauth('ZOOM', 'https://zoom.us/oauth/authorize', 'https://zoom.us/oauth/token', [],
      { tokenAuth: 'basic', scopeNote: 'Zoom scopes are selected in the Marketplace app (meeting:write, user:read, recording:read etc.), not sent at authorize.' }),
    actions: [R('list_meetings', 'GET', 'https://api.zoom.us/v2/users/me/meetings', 'List meetings'),
      W('create_meeting', 'POST', 'https://api.zoom.us/v2/users/me/meetings', 'Create meeting (Allow/Deny; money/credit Ask)')] },
  { id: 'calendly', name: 'Calendly', group: 'productivity',
    ...oauth('CALENDLY', 'https://auth.calendly.com/oauth/authorize', 'https://auth.calendly.com/oauth/token', [],
      { tokenAuth: 'basic', scopeNote: 'Calendly grants are app-capability based.' }),
    actions: [R('me', 'GET', 'https://api.calendly.com/users/me', 'Current user'),
      R('event_types', 'GET', 'https://api.calendly.com/event_types?user={userUri}', 'List event types')] },
  { id: 'todoist', name: 'Todoist', group: 'productivity',
    ...oauth('TODOIST', 'https://todoist.com/oauth/authorize', 'https://todoist.com/oauth/access_token', ['data:read_write', 'data:delete', 'project:delete']),
    actions: [R('list_tasks', 'GET', 'https://api.todoist.com/rest/v2/tasks', 'List tasks'),
      W('create_task', 'POST', 'https://api.todoist.com/rest/v2/tasks', 'Create task (Allow/Deny; money/credit Ask)')] },
  { id: 'asana', name: 'Asana', group: 'productivity',
    ...oauth('ASANA', 'https://app.asana.com/-/oauth_authorize', 'https://app.asana.com/-/oauth_token', ['default']),
    actions: [R('search_tasks', 'GET', 'https://app.asana.com/api/1.0/workspaces/{workspaceId}/tasks/search?text={q}', 'Search tasks'),
      W('create_task', 'POST', 'https://app.asana.com/api/1.0/tasks', 'Create task (Allow/Deny; money/credit Ask)')] },
  { id: 'hubspot', name: 'HubSpot', group: 'productivity',
    ...oauth('HUBSPOT', 'https://app.hubspot.com/oauth/authorize', 'https://api.hubapi.com/oauth/v1/token',
      ['crm.objects.contacts.read', 'crm.objects.contacts.write', 'crm.objects.companies.read', 'crm.objects.companies.write', 'crm.objects.deals.read', 'crm.objects.deals.write', 'tickets', 'forms']),
    actions: [R('search_contacts', 'POST', 'https://api.hubapi.com/crm/v3/objects/contacts/search', 'Search contacts'),
      W('create_contact', 'POST', 'https://api.hubapi.com/crm/v3/objects/contacts', 'Create contact (Allow/Deny; money/credit Ask)')] },
  { id: 'typeform', name: 'Typeform', group: 'productivity',
    ...oauth('TYPEFORM', 'https://api.typeform.com/oauth/authorize', 'https://api.typeform.com/oauth/token',
      ['forms:read', 'forms:write', 'responses:read', 'accounts:read', 'themes:read', 'themes:write', 'images:read', 'images:write', 'webhooks:read', 'webhooks:write']),
    actions: [R('list_forms', 'GET', 'https://api.typeform.com/forms', 'List forms'),
      R('responses', 'GET', 'https://api.typeform.com/forms/{formId}/responses', 'Read responses'),
      W('create_form', 'POST', 'https://api.typeform.com/forms', 'Create form (Allow/Deny; money/credit Ask)')] },
  { id: 'airtable', name: 'Airtable', group: 'productivity',
    ...oauth('AIRTABLE', 'https://airtable.com/oauth2/v1/authorize', 'https://airtable.com/oauth2/v1/token',
      ['data.records:read', 'data.records:write', 'data.recordComments:read', 'data.recordComments:write', 'schema.bases:read', 'schema.bases:write', 'user.email:read'], { pkce: true }),
    actions: [R('list_records', 'GET', 'https://api.airtable.com/v0/{baseId}/{tableId}', 'List records'),
      W('create_record', 'POST', 'https://api.airtable.com/v0/{baseId}/{tableId}', 'Create record (Allow/Deny; money/credit Ask)')] },

  // ---- Storage group ----
  { id: 'dropbox', name: 'Dropbox', group: 'storage',
    ...oauth('DROPBOX', 'https://www.dropbox.com/oauth2/authorize', 'https://api.dropboxapi.com/oauth2/token',
      ['account_info.read', 'files.metadata.read', 'files.metadata.write', 'files.content.read', 'files.content.write', 'sharing.read', 'sharing.write', 'file_requests.read', 'file_requests.write'],
      { pkce: true, authorizeParams: { token_access_type: 'offline' } }),
    actions: [R('search', 'POST', 'https://api.dropboxapi.com/2/files/search_v2', 'Search files'),
      W('create_folder', 'POST', 'https://api.dropboxapi.com/2/files/create_folder_v2', 'Create folder (Allow/Deny; money/credit Ask)'),
      W('create_shared_link', 'POST', 'https://api.dropboxapi.com/2/sharing/create_shared_link_with_settings', 'Create shared link (Allow/Deny; money/credit Ask)')] },
  { id: 'box', name: 'Box', group: 'storage',
    ...oauth('BOX', 'https://account.box.com/api/oauth2/authorize', 'https://api.box.com/oauth2/token', ['root_readwrite', 'manage_users', 'manage_groups', 'manage_enterprise_properties']),
    actions: [R('search', 'GET', 'https://api.box.com/2.0/search?query={q}', 'Search files'),
      W('create_folder', 'POST', 'https://api.box.com/2.0/folders', 'Create folder (Allow/Deny; money/credit Ask)')] },

  // ---- Design group ----
  { id: 'figma', name: 'Figma', group: 'design',
    ...oauth('FIGMA', 'https://www.figma.com/oauth', 'https://api.figma.com/v1/oauth/token',
      ['current_user:read', 'file_content:read', 'file_comments:read', 'file_comments:write', 'file_dev_resources:read', 'file_dev_resources:write', 'library_content:read', 'projects:read', 'webhooks:write']),
    actions: [R('get_file', 'GET', 'https://api.figma.com/v1/files/{fileKey}', 'Read file'),
      W('post_comment', 'POST', 'https://api.figma.com/v1/files/{fileKey}/comments', 'Post comment (Allow/Deny; money/credit Ask)')] },
  { id: 'canva', name: 'Canva', group: 'design',
    ...oauth('CANVA', 'https://www.canva.com/api/oauth/authorize', 'https://api.canva.com/rest/v1/oauth/token',
      ['profile:read', 'design:content:read', 'design:content:write', 'design:meta:read', 'asset:read', 'asset:write', 'folder:read', 'folder:write', 'brandtemplate:content:read', 'brandtemplate:meta:read'],
      { pkce: true, tokenAuth: 'basic' }),
    actions: [R('list_designs', 'GET', 'https://api.canva.com/rest/v1/designs', 'List designs'),
      W('create_design', 'POST', 'https://api.canva.com/rest/v1/designs', 'Create design (Allow/Deny; money/credit Ask)')] },

  // ---- Commerce / finance group ----
  { id: 'shopify', name: 'Shopify', group: 'commerce',
    auth: 'oauth2', envPrefix: 'SHOPIFY', shopScoped: true,
    authorizeUrl: 'https://{shop}.myshopify.com/admin/oauth/authorize',
    tokenUrl: 'https://{shop}.myshopify.com/admin/oauth/access_token',
    scopes: ['read_products', 'write_products', 'read_orders', 'write_orders', 'read_customers', 'write_customers', 'read_inventory', 'write_inventory', 'read_content', 'write_content', 'read_themes', 'write_themes', 'read_fulfillments', 'write_fulfillments', 'read_shipping', 'write_shipping', 'read_price_rules', 'write_price_rules', 'read_discounts', 'write_discounts'],
    scopeNote: 'Protected customer data needs Shopify approval; per-shop install, shop param validated.',
    actions: [R('list_products', 'GET', 'https://{shop}.myshopify.com/admin/api/2024-10/products.json', 'List products'),
      R('list_orders', 'GET', 'https://{shop}.myshopify.com/admin/api/2024-10/orders.json', 'List orders'),
      W('create_product', 'POST', 'https://{shop}.myshopify.com/admin/api/2024-10/products.json', 'Create product (Allow/Deny; money/credit Ask)')] },
  { id: 'stripe', name: 'Stripe', group: 'commerce', ...apiKey('STRIPE_SECRET_KEY'),
    scopeNote: 'Restricted key recommended; seat env-only. Charges/refunds/payouts are money: permission ask in action.js, never executed autonomously here.',
    actions: [R('list_customers', 'GET', 'https://api.stripe.com/v1/customers', 'List customers'),
      R('list_invoices', 'GET', 'https://api.stripe.com/v1/invoices', 'List invoices'),
      W('create_customer', 'POST', 'https://api.stripe.com/v1/customers', 'Create customer (Allow/Deny; money/credit Ask)'),
      W('create_invoice', 'POST', 'https://api.stripe.com/v1/invoices', 'Create draft invoice (Allow/Deny; money/credit Ask; sending/collecting is money: Ask)')] },
  { id: 'square', name: 'Square', group: 'commerce',
    ...oauth('SQUARE', 'https://connect.squareup.com/oauth2/authorize', 'https://connect.squareup.com/oauth2/token',
      ['MERCHANT_PROFILE_READ', 'PAYMENTS_READ', 'PAYMENTS_WRITE', 'ORDERS_READ', 'ORDERS_WRITE', 'CUSTOMERS_READ', 'CUSTOMERS_WRITE', 'INVOICES_READ', 'INVOICES_WRITE', 'ITEMS_READ', 'ITEMS_WRITE', 'INVENTORY_READ', 'INVENTORY_WRITE']),
    scopeNote: 'Payment capture is money: permission ask even with PAYMENTS_WRITE granted.',
    actions: [R('list_locations', 'GET', 'https://connect.squareup.com/v2/locations', 'List locations'),
      R('search_orders', 'POST', 'https://connect.squareup.com/v2/orders/search', 'Search orders'),
      W('create_customer', 'POST', 'https://connect.squareup.com/v2/customers', 'Create customer (Allow/Deny; money/credit Ask)')] },
  { id: 'gumroad', name: 'Gumroad', group: 'commerce',
    ...oauth('GUMROAD', 'https://gumroad.com/oauth/authorize', 'https://api.gumroad.com/oauth/token', ['edit_products', 'view_sales', 'refund_sales', 'mark_sales_as_shipped']),
    scopeNote: 'Refunds are money: permission ask.',
    actions: [R('list_products', 'GET', 'https://api.gumroad.com/v2/products', 'List products'),
      R('sales', 'GET', 'https://api.gumroad.com/v2/sales', 'List sales')] },
  { id: 'twilio', name: 'Twilio', group: 'comms', ...apiKey('TWILIO_AUTH_TOKEN'),
    scopeNote: 'Account SID in TWILIO_ACCOUNT_SID env; SMS/call sends Allow/Deny (owner Allow, unauthenticated Deny); billing is money: Ask.',
    actions: [R('list_messages', 'GET', 'https://api.twilio.com/2010-04-01/Accounts/{accountSid}/Messages.json', 'List messages'),
      W('send_sms', 'POST', 'https://api.twilio.com/2010-04-01/Accounts/{accountSid}/Messages.json', 'Send SMS (Allow/Deny; money/credit Ask)')] },
  { id: 'sendgrid', name: 'SendGrid', group: 'comms', ...apiKey('SENDGRID_API_KEY'),
    scopeNote: 'Key permissions set in SendGrid; seat env-only.',
    actions: [R('stats', 'GET', 'https://api.sendgrid.com/v3/stats', 'Send stats'),
      W('send', 'POST', 'https://api.sendgrid.com/v3/mail/send', 'Send email (Allow/Deny; money/credit Ask)')] },
];

const byId = Object.fromEntries(CONNECTORS.map((c) => [c.id, c]));
const GROUPS = [...new Set(CONNECTORS.map((c) => c.group))];

// Env var NAMES a connector needs seated (values never leave env/vault).
function envNames(c) {
  if (c.auth === 'api_key') return [c.apiKeyEnv];
  return [c.envPrefix + '_OAUTH_CLIENT_ID', c.envPrefix + '_OAUTH_CLIENT_SECRET'];
}
function tokenEnvName(c) {
  return 'VISION_CONNECTOR_TOKEN_' + c.id.toUpperCase().replace(/[^A-Z0-9]+/g, '_');
}
// Public view: no endpoints secrets exist here, but keep token URLs + env
// names (names are documentation, not secrets) and full scopes.
function publicView(c) {
  return {
    id: c.id, name: c.name, group: c.group, auth: c.auth,
    scopes: c.scopes, scope_note: c.scopeNote || null,
    env_required: envNames(c), token_env_fallback: tokenEnvName(c),
    authorize_path: c.auth === 'oauth2' ? '/api/connectors/' + c.id + '/authorize' : null,
    redirect_uri_path: c.auth === 'oauth2' ? '/api/connectors/' + c.id + '/callback' : null,
    status_path: '/api/connectors/' + c.id + '/status',
    action_path: '/api/connectors/' + c.id + '/action',
    actions: c.actions.map(({ id, kind, method, description }) => ({ id, kind, method, description })),
  };
}

module.exports = { CONNECTORS, byId, GROUPS, envNames, tokenEnvName, publicView };

// House extension (wiring branch feat/connector-wiring, Dec 30, 2026):
// the house connector extension entries live in ./house-registry.js and
// are re-exported here so the connectors hub/status surfaces can read
// them from this one registry module. House entries carry a houseState
// (SPEC-ONLY / BLOCKED / EXCLUDED) — listing != connected, the same rule
// this file's header states. Values never live in the repo: env NAMES
// and status only.
try {
  const houseExt = require('./house-registry');
  module.exports.HOUSE_CONNECTORS =
    houseExt && Array.isArray(houseExt.HOUSE_CONNECTORS) ? houseExt.HOUSE_CONNECTORS : [];
} catch (e) {
  module.exports.HOUSE_CONNECTORS = [];
}
