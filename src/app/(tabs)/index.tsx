import PostListItem from '@/components/PostListItem';
import { Dimensions, FlatList, StyleSheet, Text, View, ViewToken } from 'react-native';
import posts from '@assets/data/posts.json';
import { useRef, useState } from 'react';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import FeedTab from '@/components/GenericComponent/FeedTab';

const TABS = {
  EXPLORE: 'Explore',
  FOLLOWING: 'Following',
  FOR_YOU: 'For You',
};

export default function Index() {
  const { height } = Dimensions.get('window');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [activeTab, setActiveTab] = useState(TABS.FOR_YOU);

  const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    if (viewableItems.length > 0) {
      setCurrentIndex(viewableItems[0].index ?? 0);
    }
  });

  return (
    <View
      style={{
        flex: 1,
      }}
    >
      <View style={styles.topBar}>
        <MaterialIcons name="live-tv" size={24} color="white" />
        <View style={styles.navigationBar}>
          <FeedTab title={TABS.EXPLORE} setActiveTab={setActiveTab} activeTab={activeTab} />
          <FeedTab title={TABS.FOLLOWING} setActiveTab={setActiveTab} activeTab={activeTab} />
          <FeedTab title={TABS.FOR_YOU} setActiveTab={setActiveTab} activeTab={activeTab} />
        </View>
        <Ionicons name="search" size={24} color="white" />
        {/* <Ionicons name='settings' size={24} color='white' /> */}
      </View>

      <FlatList
        data={posts}
        renderItem={({ item, index }) => (
          <PostListItem postItem={item} isActive={index === currentIndex} />
        )}
        showsVerticalScrollIndicator={false}
        snapToInterval={height - 80}
        decelerationRate={'fast'}
        disableIntervalMomentum
        onViewableItemsChanged={onViewableItemsChanged.current}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    top: 70,
    position: 'absolute',
    zIndex: 1,
    paddingHorizontal: 15,
  },
  navigationBar: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 30,
  },
});
