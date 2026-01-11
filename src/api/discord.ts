import { logout } from '@/utils/auth/hooks';
import { callReturn } from '@/utils/fetch/core';
import { discordRequest } from '@/utils/fetch/requests';

export type UserInfo = {
  id: string;
  username: string;
  discriminator: string;
  avatar: string;
  mfa_enabled?: boolean;
  banner?: string;
  accent_color?: number;
  locale?: string;
  flags?: number;
  premium_type?: number;
  public_flags?: number;
};

export type Guild = {
  id: string;
  name: string;
  icon: string;
  permissions: string;
};

export type IconHash = string;

// تم إصلاح القيم هنا لتجنب خطأ Bitwise Shift (1 << 32)
export enum PermissionFlags {
  CREATE_INSTANT_INVITE = 1,
  KICK_MEMBERS = 2,
  BAN_MEMBERS = 4,
  ADMINISTRATOR = 8,
  MANAGE_CHANNELS = 16,
  MANAGE_GUILD = 32,
  ADD_REACTIONS = 64,
  VIEW_AUDIT_LOG = 128,
  PRIORITY_SPEAKER = 256,
  STREAM = 512,
  VIEW_CHANNEL = 1024,
  SEND_MESSAGES = 2048,
  SEND_TTS_MESSAGES = 4096,
  MANAGE_MESSAGES = 8192,
  EMBED_LINKS = 16384,
  ATTACH_FILES = 32768,
  READ_MESSAGE_HISTORY = 65536,
  MENTION_EVERYONE = 131072,
  USE_EXTERNAL_EMOJIS = 262144,
  VIEW_GUILD_INSIGHTS = 524288,
  CONNECT = 1048576,
  SPEAK = 2097152,
  MUTE_MEMBERS = 4194304,
  DEAFEN_MEMBERS = 8388608,
  MOVE_MEMBERS = 16777216,
  USE_VAD = 33554432,
  CHANGE_NICKNAME = 67108864,
  MANAGE_NICKNAMES = 134217728,
  MANAGE_ROLES = 268435456,
  MANAGE_WEBHOOKS = 536870912,
  MANAGE_EMOJIS_AND_STICKERS = 1073741824,
  USE_APPLICATION_COMMANDS = 2147483648,
  REQUEST_TO_SPEAK = 4294967296,        // 1 << 32
  MANAGE_EVENTS = 8589934592,           // 1 << 33
  MANAGE_THREADS = 17179869184,         // 1 << 34
  CREATE_PUBLIC_THREADS = 34359738368,  // 1 << 35
  CREATE_PRIVATE_THREADS = 68719476736, // 1 << 36
  USE_EXTERNAL_STICKERS = 137438953472, // 1 << 37
  SEND_MESSAGES_IN_THREADS = 274877906944,
  USE_EMBEDDED_ACTIVITIES = 549755813888,
  MODERATE_MEMBERS = 1099511627776,
}

export enum ChannelTypes {
  GUILD_TEXT = 0,
  DM = 1,
  GUILD_VOICE = 2,
  GROUP_DM = 3,
  GUILD_CATEGORY = 4,
  GUILD_ANNOUNCEMENT = 5,
  ANNOUNCEMENT_THREAD = 10,
  PUBLIC_THREAD = 11,
  PRIVATE_THREAD = 12,
  GUILD_STAGE_VOICE = 13,
  GUILD_DIRECTORY = 14,
  GUILD_FORUM = 15,
}

export async function fetchUserInfo(accessToken: string) {
  return await callReturn<UserInfo>(
    `/users/@me`,
    discordRequest(accessToken, {
      request: {
        method: 'GET',
      },
      allowed: {
        401: async () => {
          await logout();
          throw new Error('Not logged in');
        },
      },
    })
  );
}

export async function getGuilds(accessToken: string) {
  return await callReturn<Guild[]>(
    `/users/@me/guilds`,
    discordRequest(accessToken, { request: { method: 'GET' } })
  );
}

export async function getGuild(accessToken: string, id: string) {
  return await callReturn<Guild>(
    `/guilds/${id}`,
    discordRequest(accessToken, { request: { method: 'GET' } })
  );
}

export function iconUrl(guild: Guild) {
  return `https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}`;
}

export function avatarUrl(user: UserInfo) {
  return `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}?size=512`;
}

export function bannerUrl(id: string, banner: string): string {
  return `https://cdn.discordapp.com/banners/${id}/${banner}?size=1024`;
}