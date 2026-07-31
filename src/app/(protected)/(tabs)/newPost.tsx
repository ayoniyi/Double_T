import {
  View,
  Text,
  Button,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Platform,
  KeyboardAvoidingView,
  Alert,
} from 'react-native';
import {
  CameraView,
  CameraType,
  useCameraPermissions,
  useMicrophonePermissions,
} from 'expo-camera';
import { useEffect, useRef, useState } from 'react';
import * as Linking from 'expo-linking';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { useMutation } from '@tanstack/react-query';
import { useAuthStore } from '@/stores/useAuthStore';
import * as FileSystem from 'expo-file-system';
import { createPost, uploadVideoToStorage } from '@/services/posts';

export default function NewPost() {
  const user = useAuthStore((state) => state.user);
  const [facing, setFacing] = useState<CameraType>('back');

  const [permission, requestPermission] = useCameraPermissions();
  const [microphonePermission, requestMicrophonePermission] = useMicrophonePermissions();
  const [isRecording, setIsRecording] = useState(false);

  const [video, setVideo] = useState<string>();
  const [description, setDescription] = useState<string>('');

  const cameraRef = useRef<CameraView | null>(null);

  //console.log('videooo', video);

  const { mutate: createNewPost, isPending } = useMutation({
    mutationFn: async ({ video, description }: { video: string; description: string }) => {
      const fileExtension = video.split('.').pop() || 'mp4';
      const fileName = `${user?.id}/${Date.now()}.${fileExtension}`;

      const file = new FileSystem.File(video);
      const fileBuffer = await file.bytes();

      if (user) {
        const videoUrl = await uploadVideoToStorage({ fileName, fileExtension, fileBuffer });
        await createPost({ video_url: videoUrl, description, user_id: user?.id as string });
      }
    },
    onSuccess: () => {
      setVideo(undefined);
      setDescription('');
      router.back();
    },
    onError: () => {
      Alert.alert('Error', 'Something went wrong. Try again');
    },
  });

  const videoPlayer = useVideoPlayer(null, (player) => {
    player.loop = true;
  });

  useEffect(() => {
    if (video) {
      videoPlayer.replace({ uri: video });
      videoPlayer.play();
    }
  }, [video]);

  useEffect(() => {
    (async () => {
      if (permission && !permission.granted && permission.canAskAgain) {
        requestPermission();
      }
      if (
        microphonePermission &&
        !microphonePermission.granted &&
        microphonePermission.canAskAgain
      ) {
        requestMicrophonePermission();
      }
    })();
  }, [permission, microphonePermission]);

  if (!permission || !microphonePermission) {
    return <View />;
  }

  if (
    (permission && !permission.granted && !permission.canAskAgain) ||
    (microphonePermission && !microphonePermission.granted && !microphonePermission.canAskAgain)
  ) {
    return (
      <View style={styles.permissionContainer}>
        <Text style={styles.permissionText}>
          We need your permission to use the camera and microphone
        </Text>
        <Button title="Grant permission" onPress={() => Linking.openSettings()} />
      </View>
    );
  }

  const toggleCameraFacing = () => {
    setFacing((current) => (current === 'back' ? 'front' : 'back'));
  };

  const selectFromGallery = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['videos'],
      // allowsEditing: true,
      // aspect: [16, 9],
      quality: 1,
    });

    if (!result.canceled) {
      const uri = result.assets[0].uri;

      setVideo(uri);

      // await videoPlayer.replaceAsync({ uri });
      videoPlayer.replace(uri);
      videoPlayer.play();
    }
  };

  const dismissVideo = () => {
    setVideo(undefined);
    // videoPlayer.release();
    videoPlayer.pause();
  };

  const startRecording = async () => {
    setIsRecording(true);
    const recordedVideo = await cameraRef.current?.recordAsync();
    setIsRecording(false);
    if (recordedVideo?.uri) {
      const uri = recordedVideo.uri;
      //console.log('recordedVideo', recordedVideo.uri);
      // setVideo(recordedVideo.uri);
      // await videoPlayer.replaceAsync({ uri });
      setVideo(uri);
      videoPlayer.replace(uri);
      videoPlayer.play();
    }
  };

  const stopRecording = () => {
    setIsRecording(false);
    cameraRef.current?.stopRecording();
  };

  const postVideo = () => {
    if (!video) {
      Alert.alert('Error', 'No Video Selcted');
      return;
    }
    createNewPost({ video, description });
  };

  const renderCamera = () => {
    return (
      <View style={{ flex: 1 }}>
        <CameraView ref={cameraRef} mode="video" style={{ flex: 1 }} facing={facing} />
        <View style={{ position: 'absolute', top: 40, left: 20 }}>
          <Ionicons name="close" size={40} color="white" onPress={() => router.back()} />
        </View>
        <View style={styles.bottomControls}>
          <Ionicons name="image" size={40} color="white" onPress={() => selectFromGallery()} />
          <TouchableOpacity
            style={[styles.recordButton, isRecording && styles.recordingButton]}
            onPress={isRecording ? stopRecording : startRecording}
          ></TouchableOpacity>
          <Ionicons
            name="camera-reverse"
            size={40}
            color="white"
            onPress={() => toggleCameraFacing()}
          />
        </View>
      </View>
    );
  };

  const renderRecordedVideo = () => {
    return (
      <SafeAreaView style={{ flex: 1 }} edges={['bottom']}>
        <View style={styles.closeIcon}>
          <Ionicons name="close" size={40} color="white" onPress={dismissVideo} />
        </View>

        <View style={styles.videoContainer}>
          <VideoView player={videoPlayer} contentFit="cover" style={styles.video} />
        </View>

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={5}
          style={styles.descriptionContainer}
        >
          <TextInput
            placeholder="Add a description"
            placeholderTextColor="#aaa"
            style={styles.input}
            multiline
            value={description}
            onChangeText={setDescription}
          />
          <TouchableOpacity style={styles.postButton} onPress={postVideo}>
            <Text style={styles.postText}>Post</Text>
          </TouchableOpacity>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  };

  return (
    <>
      {
        video ? renderRecordedVideo() : renderCamera()
        //renderRecordedVideo()
        //renderRecordedVideo()
        //renderCamera()
      }
    </>
  );
}

const styles = StyleSheet.create({
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  permissionText: {
    color: 'white',
    textAlign: 'center',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  recordButton: {
    width: 80,
    height: 80,
    backgroundColor: 'white',
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  recordingButton: {
    backgroundColor: '#f44336',
  },
  closeIcon: {
    position: 'absolute',
    top: 50,
    left: 20,
    zIndex: 1,
  },
  bottomControls: {
    position: 'absolute',
    bottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    width: '100%',
  },
  videoContainer: {
    flex: 1,
    // width: '100%',
    // height: '100%',
    // backgroundColor: 'black',
    backgroundColor: 'black',
  },
  video: {
    // flex: 1,
    // aspectRatio: 9 / 16,
    flex: 1,
  },
  input: {
    flex: 1,
    color: 'white',
    backgroundColor: '#111',
    borderRadius: 10,
    paddingVertical: 15,
    paddingHorizontal: 10,
    maxHeight: 110,
    // position: 'absolute',
    // bottom: 20,
    // left: 20,
    // right: 20,

    // fontSize: 16,
    // padding: 10,

    // height: 100,
  },
  postText: {
    fontSize: 17,
    color: '#fff',
    fontWeight: '700',
  },
  postButton: {
    backgroundColor: '#FF0050',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 10,
    // alignSelf: 'flex-end',
  },
  descriptionContainer: {
    paddingHorizontal: 5,
    display: 'flex',
    flexDirection: 'row',
    gap: 10,
    marginBottom: 15,
  },
});
