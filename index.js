import { Client, GatewayIntentBits, Events } from 'discord.js';
import jsonData from './config.json' with { type: "json" };
import { Player } from 'discord-player';
import { SoundcloudExtractor  } from 'discord-player-soundcloud';
import { YoutubeExtractor   } from "discord-player-youtubei";
import { play, stop, skip, shuffle, loop, pause, filters } from './src/musicplayer.js';
//import { voicePlay } from './src/voicemusicplayer.js';

import { autoCompleteSongs, autoCompleteFilters } from './src/autocomplete.js';
import { deleteOldBotMessagesCommand, checkCommandPermissions } from './src/discord-utils.js';
import { init_slash_commands } from './src/loader.js';
import { handle_events } from './src/events.js'
//import { ProxyAgent } from 'undici'
//import { addSpeechEvent, SpeechEvents } from "discord-speech-recognition";
//import { joinVoiceChannel } from '@discordjs/voice';

/***************** GLOBAL VARIABLES ****************/

let lastTextChannel;


/***************** SET UP ****************/
init_slash_commands()

const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildVoiceStates, GatewayIntentBits.GuildMessages] });
const player = new Player(client);

//Handling Player events
handle_events(player, client)


/***************** VOICE RECOGNITION ****************/

/**
 * 
  addSpeechEvent(client, {
    lang: "it-IT",
    profanityFilter: false,
  });

  client.on(SpeechEvents.speech, async (msg) => {
    const wakeWords = ["radio"]
    const words = (msg.content ?? "").toLowerCase().split(/\s+/);
    const wakeWordIndex = words.findIndex((word) => wakeWords.includes(word));
    if (wakeWordIndex === -1) return;

    const [command, ...args] = words.slice(wakeWordIndex + 1);
    if (command === "riproducti") await voicePlay(msg, lastTextChannel)
  });
 */

/***************** EXTRACTORS FOR DISCORDJS ****************/


// Enables SoundCloud Extractor
//await player.extractors.register(SoundcloudExtractor);

// Enables Youtube Extractor
await player.extractors.register(YoutubeExtractor, {
    downloads: {
        ytdlp: {
            cookiePath: "cookie.txt"
        }
    }
});

client.on('interactionCreate', async interaction => {
  lastTextChannel = interaction.channel;
  if (interaction.isChatInputCommand()) await handleChatCommands(interaction);
	else if (interaction.isAutocomplete()) await handleAutoComplete(interaction)
  else if (interaction.isButton()) await handleButtons(interaction)
});

async function handleButtons(interaction) {
  if (!checkCommandPermissions(interaction)) return
  if (interaction.customId == 'stop') await stop(interaction)
  if (interaction.customId == 'pause') await pause(interaction)
  if (interaction.customId == 'next_track') await skip(interaction)
  if (interaction.customId == 'shuffle') await shuffle(interaction)
}

async function handleAutoComplete(interaction) {
  if (!checkCommandPermissions(interaction)) return
  if (interaction.commandName == 'play') await autoCompleteSongs(interaction)
  if (interaction.commandName == 'filters') await autoCompleteFilters(interaction)
}

async function handleChatCommands(interaction) {
  /**
   const voiceChannel = interaction.member.voice.channel;
   joinVoiceChannel({
     channelId: voiceChannel.id,
     guildId: voiceChannel.guild.id,
     adapterCreator: voiceChannel.guild.voiceAdapterCreator,
     selfDeaf: false,
   });
   * 
   */
  if (interaction.commandName === 'delete-messages') {
    deleteOldBotMessagesCommand(interaction)
    return
  }

  if (!checkCommandPermissions(interaction)) return

  if (interaction.commandName === 'play') await play(interaction)
  if (interaction.commandName === 'stop') await stop(interaction)
  if (interaction.commandName === 'skip') await skip(interaction)
  if (interaction.commandName === 'loop') await loop(interaction)
  if (interaction.commandName === 'filters') await filters(interaction)
}

client.login(jsonData.token);
