import { Dimensions, Text, TouchableOpacity, View } from 'react-native';
import { Post } from '../types/types';
import { useVideoPlayer, VideoView } from 'expo-video';
import { StyleSheet, Button } from 'react-native';
import { Entypo, Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';

type PostListItemProps = {
  postItem: Post;
  isActive: boolean;
};

//const videoSource = ""
//"video_url": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",

export default function PostListItem({ postItem, isActive }: PostListItemProps) {
  const { height } = Dimensions.get('window');
  const { nrOfComments, nrOfLikes, nrOfShares, description, user, video_url } = postItem;

  const player = useVideoPlayer(video_url, (player) => {
    player.loop = true;
    player.volume = 0;
    // player.play();
  });

  useFocusEffect(
    useCallback(() => {
      if (!player) return;

      try {
        if (isActive) {
          player.play();
        }
      } catch (err) {
        console.error('Error toggling playback:', err);
      }
      return () => {
        try {
          if (player && isActive) {
            player.pause();
          }
        } catch (err) {
          console.error('Error toggling playback:', err);
        }
      };
    }, [isActive, player]),
  );
  return (
    <View style={{ height: height - 80 }}>
      <VideoView
        style={{ flex: 1 }}
        contentFit="cover"
        //nativeControls={false}
        player={player}
      />

      <View style={styles.interactionBar}>
        <TouchableOpacity style={styles.actionButton} onPress={() => console.log('heart')}>
          <Ionicons name="heart" size={35} color="white" />
          <Text style={styles.actionText}>{nrOfComments[0]?.count || 0}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton} onPress={() => console.log('comment')}>
          <Ionicons name="chatbubble" size={35} color="white" />
          <Text style={styles.actionText}>{nrOfLikes[0]?.count || 0}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton} onPress={() => console.log('share')}>
          <Ionicons name="arrow-redo" size={35} color="white" />
          <Text style={styles.actionText}>{nrOfShares[0]?.count || 0}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.avatar} onPress={() => console.log('profile')}>
          {/* <View> */}
          <Text style={styles.avatarText}>{user?.username?.charAt(0)?.toUpperCase() || ''}</Text>
          {/* </View> */}
        </TouchableOpacity>
      </View>

      <View style={styles.videoInfo}>
        <Text style={styles.nickName}>{user?.username}</Text>
        <Text style={styles.videoDescription}>{description}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // contentContainer: {
  //   flex: 1,
  //   padding: 10,
  //   alignItems: 'center',
  //   justifyContent: 'center',
  //   paddingHorizontal: 50,
  // },
  // video: {
  //   width: 350,
  //   height: 275,
  // },
  // controlsContainer: {
  //   padding: 10,
  // },
  interactionBar: {
    position: 'absolute',
    bottom: 70,
    right: 20,
    //left:0,
    width: 60,
    alignItems: 'center',
    gap: 20,
  },
  actionButton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 5,
  },
  avatar: {
    width: 35,
    height: 35,
    borderRadius: 20,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontWeight: 'bold',
    fontSize: 25,
  },
  videoInfo: {
    position: 'absolute',
    bottom: 70,
    left: 20,
    width: '80%',
  },
  nickName: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 5,
  },
  videoDescription: {
    color: 'white',
    fontSize: 16,
    marginBottom: 5,
  },
});
