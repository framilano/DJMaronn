import { useMainPlayer, useQueue } from 'discord-player';
import { info, debug, error, sendEmbedded } from "./discord-utils.js"


export async function voicePlay(voiceMessage, lastTextChannel) {
  debug(null, "[play START]")
  // Get the player instance and song query
  const player = useMainPlayer();
  const query = voiceMessage.content;

  //let sanitizedQuery = query.trim().split('watch?v=')[1].split('?')[0]
  let sanitizedQuery = query.trim()
  
  info(null, `Sanitized query: ${sanitizedQuery}`)
  
  // Get the voice channel of the user
  const voiceChannel = voiceMessage.channel;
  
  //Retrieving currentQueue
  let queue = useQueue(voiceMessage.channel.guild);
  
  // Play the song in the voice channel
  let result = null;
  
  //Handle some metadata for the queue
  let queueCreationOptions = {  //These options are set in queue only during its creation with nodeOptions
    metadata: {
      channel: lastTextChannel,
      isFirstTrack: true
    }
  }
  
  //Actually play the music
  try {
    result = await player.play(voiceChannel, sanitizedQuery, { requestedBy: voiceMessage.author.id, nodeOptions: queueCreationOptions })
  } catch (e) {
    // Handle any errors that occur
    error(lastTextChannel, e.message);
    sendEmbedded({title: 'An error occurred while playing the song! ' + e.code, description: e.message, msgSource: lastTextChannel, editReply: true})
    return
  }
  
  //Queue before this play was empty (or never existed)
  if (!queue || queue.size == 0) await sendEmbedded({ title: `Starting new queue with: ${result.track.title}`, msgSource: lastTextChannel, url: result.track.url, editReply: true})
  else {
    sendEmbedded({
      title: `Adding "${result.track.title}" to the queue`, 
      msgSource: lastTextChannel, 
      description: `There are ${queue.size} songs left in queue`,
      url: result.track.url, 
      editReply: true
    })
  }

  debug(null, "[play STOP]")
}