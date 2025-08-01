import React, { useState, useEffect } from 'react';
import { Text, View, StyleSheet, TextInput, FlatList, TouchableOpacity, ScrollView, Dimensions } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { BarChart } from 'react-native-chart-kit';

const moods = ['😃', '😐', '😢', '😡', '🥳', '😶', '🤒','😱'];
 
function HomeScreen() {
  const [selectedMood, setSelectedMood] = useState(null);
  const [note, setNote] = useState('');

  const saveMood = async () => {
    if (!selectedMood) return;
    const entry = { mood: selectedMood, note, date: new Date().toISOString() };
    const existing = JSON.parse(await AsyncStorage.getItem('moods')) || [];
    await AsyncStorage.setItem('moods', JSON.stringify([entry, ...existing]));
    setSelectedMood(null);
    setNote('');
    alert('Mood saved!');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>How are you feeling today?</Text>
      <View style={styles.moodRow}>
        {moods.map((m) => (
          <TouchableOpacity key={m} onPress={() => setSelectedMood(m)} style={[styles.moodBtn, selectedMood === m && styles.selectedMood]}>
            <Text style={styles.mood}>{m}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <TextInput
        placeholder="Add a note (optional)"
        value={note}
        onChangeText={setNote}
        style={styles.input}
      />
      <TouchableOpacity onPress={saveMood} style={styles.saveBtn}>
        <Text style={styles.saveText}>Save Mood</Text>
      </TouchableOpacity>
    </View>
  );
}

function HistoryScreen() {
  const [history, setHistory] = useState([]);

  useEffect(() => {
    const load = async () => {
      const stored = JSON.parse(await AsyncStorage.getItem('moods')) || [];
      setHistory(stored);
    };
    load();
  }, []);

  return (
    <FlatList
      data={history}
      keyExtractor={(item, index) => index.toString()}
      contentContainerStyle={styles.list}
      renderItem={({ item }) => (
        <View style={styles.card}>
          <Text style={styles.mood}>{item.mood}</Text>
          <Text style={styles.note}>{item.note}</Text>
          <Text style={styles.date}>{new Date(item.date).toLocaleString()}</Text>
        </View>
      )}
    />
  );
}

function StatsScreen() {
  const [counts, setCounts] = useState({});

  useEffect(() => {
    const load = async () => {
      const stored = JSON.parse(await AsyncStorage.getItem('moods')) || [];
      const moodCounts = {};

      stored.forEach(entry => {
        moodCounts[entry.mood] = (moodCounts[entry.mood] || 0) + 1;
      });

      setCounts(moodCounts);
    };
    load();
  }, []);

  const moodLabels = Object.keys(counts);
  const moodValues = Object.values(counts);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Mood Statistics</Text>
      {moodLabels.length > 0 ? (
        <BarChart
          data={{
            labels: moodLabels,
            datasets: [{ data: moodValues }]
          }}
          width={Dimensions.get('window').width - 40}
          height={220}
          yAxisLabel=""
          chartConfig={{
            backgroundColor: '#fff',
            backgroundGradientFrom: '#e4e3e9ff',
            backgroundGradientTo: '#daaff6ff',
            decimalPlaces: 0,
            color: (opacity = 1) => `rgba(76, 175, 80, ${opacity})`,
            labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
            style: { borderRadius: 16 },
            propsForBackgroundLines: { stroke: '#ccc' }
          }}
          style={{ borderRadius: 16 }}
        />
      ) : (
        <Text style={{ marginTop: 20 }}>No mood data available.</Text>
      )}
    </ScrollView>
  );
}

const Tab = createBottomTabNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarIcon: ({ color, size }) => {
            let iconName;
            if (route.name === 'Home') iconName = 'happy-outline';
            else if (route.name === 'History') iconName = 'time-outline';
            else if (route.name === 'Stats') iconName = 'bar-chart-outline';

            return <Ionicons name={iconName} size={size} color={color} />;
          },
          tabBarActiveTintColor: '#7af37eff',
          tabBarInactiveTintColor: 'gray',
        })}
      >
        <Tab.Screen name="Home" component={HomeScreen} />
        <Tab.Screen name="History" component={HistoryScreen} />
        <Tab.Screen name="Stats" component={StatsScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fdc7ebff',
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    marginBottom: 24,
    color: '#333',
  },
  moodRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 24,
    flexWrap: 'wrap',
  },
  moodBtn: {
    padding: 14,
    margin: 6,
    borderRadius: 16,
    backgroundColor: '#fe5789ff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  selectedMood: {
    backgroundColor: '#571111ff',
    borderColor: '#f1bfc9ff',
    borderWidth: 2,
  },
  mood: {
    fontSize: 34,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 14,
    padding: 12,
    width: '100%',
    backgroundColor: '#fff',
    fontSize: 16,
    marginBottom: 16,
  },
  saveBtn: {
    backgroundColor: '#659066ff',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 14,
    shadowColor: '#041805ff',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  saveText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  list: {
    padding: 20,
    backgroundColor: '#f78bc3ff',
  },
  card: {
    backgroundColor: '#f6d8f2ff',
    padding: 16,
    marginVertical: 10,
    borderRadius: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  note: {
    fontSize: 16,
    marginVertical: 6,
    color: '#444',
  },
  date: {
    fontSize: 13,
    color: '#999',
  }
});