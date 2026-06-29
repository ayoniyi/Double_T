import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

type FeedTabProps = {
  title: string;
  setActiveTab: (title: string) => void;
  activeTab: string;
};
export default function FeedTab({ title, setActiveTab, activeTab }: FeedTabProps) {
  return (
    <TouchableOpacity onPress={() => setActiveTab(title)} style={styles.tabContainer}>
      <Text style={[styles.tabText, activeTab === title && styles.activeTabText]}>{title}</Text>
      {activeTab === title && <View style={styles.activeDot} />}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  tabContainer: {
    alignItems: 'center',
  },
  tabText: {
    fontWeight: 'bold',
    fontSize: 16,
    color: 'grey',
  },
  activeTabText: {
    color: 'white',
  },
  activeDot: {
    width: 20,
    height: 4,
    borderRadius: 5,
    backgroundColor: 'white',
    marginTop: 4,
  },
});
