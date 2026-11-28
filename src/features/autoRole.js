// Gives every new member a role when they join.
// Role ID comes from AUTO_ROLE_ID (set in render.yaml).
const { Events, PermissionFlagsBits } = require('discord.js');

function setupAutoRole(client) {
  const roleId = (process.env.AUTO_ROLE_ID || '1562521208367484978').trim();
  if (!roleId) {
    console.warn('AUTO_ROLE_ID not set - auto-role disabled.');
    return;
  }

  client.on(Events.GuildMemberAdd, async member => {
    const role = member.guild.roles.cache.get(roleId);
    if (!role) return; // role belongs to a different server

    const me = member.guild.members.me;
    if (!me?.permissions.has(PermissionFlagsBits.ManageRoles)) {
      console.error(`Auto-role: missing "Manage Roles" permission in ${member.guild.name}`);
      return;
    }
    if (role.position >= me.roles.highest.position) {
      console.error(`Auto-role: move the bot's role above "${role.name}" in ${member.guild.name}'s role list`);
      return;
    }

    try {
      await member.roles.add(role, 'Auto-role on join');
      console.log(`Auto-role: gave "${role.name}" to ${member.user.tag}`);
    } catch (err) {
      console.error(`Auto-role: failed for ${member.user.tag}:`, err.message);
    }
  });

  console.log(`Auto-role enabled (role ${roleId})`);
}

module.exports = { setupAutoRole };
