import React, { useState } from 'react';
import { 
  View, Text, FlatList, TouchableOpacity, TextInput, Alert, StyleSheet, 
  SafeAreaView, KeyboardAvoidingView, Platform 
} from 'react-native';
import Modal from 'react-native-modal';
import { LinearGradient } from 'expo-linear-gradient';
import * as Animatable from 'react-native-animatable';
import { Ionicons } from '@expo/vector-icons';
import { Picker } from 'react-native';

const App = () => {
  const [tickets, setTickets] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingTicket, setEditingTicket] = useState(null);
  const [title, setTitle] = useState('');
  const [status, setStatus] = useState('Created');
  const [priority, setPriority] = useState('Medium');
  const [rating, setRating] = useState(0);
  const [description, setDescription] = useState('');
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('All');

  const statuses = ['Created', 'Under Assistance', 'Completed'];
  const priorities = ['Low', 'Medium', 'High'];

  const colors = {
    Created: '#FF4444',
    'Under Assistance': '#44A1FF',
    Completed: '#00C853',
  };

  const priorityColors = {
    Low: '#9E9E9E',
    Medium: '#FFC107',
    High: '#E53935',
  };

  const openModal = (ticket = null) => {
    if (ticket) {
      setEditingTicket(ticket);
      setTitle(ticket.title);
      setStatus(ticket.status);
      setPriority(ticket.priority);
      setRating(ticket.rating);
      setDescription(ticket.description || '');
    } else {
      setEditingTicket(null);
      setTitle('');
      setStatus('Created');
      setPriority('Medium');
      setRating(0);
      setDescription('');
    }
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
  };

  const saveTicket = () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Title is required');
      return;
    }

    if (editingTicket) {
      const updatedTickets = tickets.map(t =>
        t.id === editingTicket.id
          ? { ...t, title, status, priority, rating, description }
          : t
      );
      setTickets(updatedTickets);
    } else {
      const newTicket = {
        id: Date.now(),
        title,
        status,
        priority,
        rating: 0,
        description,
        date: new Date().toLocaleDateString(), // Add creation date
      };
      setTickets([...tickets, newTicket]);
    }
    closeModal();
  };

  const deleteTicket = id => {
    Alert.alert('Confirm', 'Delete this ticket?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => setTickets(prev => prev.filter(t => t.id !== id)),
      },
    ]);
  };

  const renderStars = item => {
    // Only allow rating if status is Completed
    if (item.status !== 'Completed') return <Text style={{ color: '#999' }}>Rate after completion</Text>;

    return [...Array(5)].map((_, i) => (
      <TouchableOpacity
        key={i}
        onPress={() => updateRating(item.id, i + 1)}
      >
        <Text style={[styles.star, i < item.rating && styles.starFilled]}>
          {i < item.rating ? '★' : '☆'}
        </Text>
      </TouchableOpacity>
    ));
  };

  const updateRating = (id, newRating) => {
    setTickets(prev =>
      prev.map(t => (t.id === id ? { ...t, rating: newRating } : t))
    );
  };

  const filteredTickets = tickets
    .filter(t => t.title.toLowerCase().includes(search.toLowerCase()))
    .filter(t => priorityFilter === 'All' || t.priority === priorityFilter);

  const renderTicket = ({ item }) => (
    <Animatable.View animation="fadeInUp" duration={500} style={styles.ticketWrapper}>
      <LinearGradient
        colors={['#FFFFFF', '#F7FAFF']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.ticketItem}
      >
        <View style={styles.ticketHeader}>
          <Text style={styles.ticketTitle}>{item.title}</Text>
          <View style={[styles.priorityBadge, { backgroundColor: priorityColors[item.priority] }]}>
            <Text style={styles.priorityText}>{item.priority}</Text>
          </View>
        </View>

        <Text style={styles.ticketDescription}>{item.description || 'No description'}</Text>
        <Text style={styles.dateText}>Created on: {item.date}</Text>

        <View style={[styles.statusBadge, { backgroundColor: colors[item.status] }]}>
          <Text style={styles.statusText}>{item.status}</Text>
        </View>

        <View style={styles.rating}>{renderStars(item)}</View>

        <View style={styles.actions}>
          <TouchableOpacity onPress={() => openModal(item)}>
            <Ionicons name="create-outline" size={22} color="#0A84FF" />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => deleteTicket(item.id)}>
            <Ionicons name="trash-outline" size={22} color="#FF3B30" />
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </Animatable.View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>🎟 Ticket Tracker</Text>
      <Text style={styles.subheader}>Stay organized and track progress efficiently</Text>

      <View style={styles.searchBar}>
        <Ionicons name="search-outline" size={20} color="#555" />
        <TextInput
          placeholder="Search tickets..."
          placeholderTextColor="#999"
          style={styles.searchInput}
          value={search}
          onChangeText={setSearch}
        />
        <Picker
          selectedValue={priorityFilter}
          style={{ width: 130, height: 40 }}
          onValueChange={setPriorityFilter}
        >
          <Picker.Item label="All Priorities" value="All" />
          {priorities.map(p => <Picker.Item key={p} label={p} value={p} />)}
        </Picker>
      </View>

      {filteredTickets.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="ticket-outline" size={64} color="#D3D3D3" />
          <Text style={styles.emptyText}>No tickets found!</Text>
        </View>
      ) : (
        <FlatList
          data={filteredTickets}
          renderItem={renderTicket}
          keyExtractor={item => item.id.toString()}
          contentContainerStyle={{ paddingBottom: 100 }}
        />
      )}

      <TouchableOpacity style={styles.fab} onPress={() => openModal()}>
        <Ionicons name="add" size={32} color="#FFFFFF" />
      </TouchableOpacity>

      <Modal
        isVisible={modalVisible}
        onBackdropPress={closeModal}
        style={styles.bottomModal}
        backdropTransitionOutTiming={0}
      >
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={styles.modalContent}>
            <Text style={styles.modalHeader}>{editingTicket ? 'Edit Ticket' : 'New Ticket'}</Text>

            <TextInput
              style={styles.input}
              placeholder="Ticket Title"
              value={title}
              onChangeText={setTitle}
            />
            <TextInput
              style={[styles.input, { height: 80 }]}
              placeholder="Description"
              value={description}
              onChangeText={setDescription}
              multiline
            />

            <Picker selectedValue={status} onValueChange={setStatus} style={styles.picker}>
              {statuses.map(s => <Picker.Item key={s} label={s} value={s} />)}
            </Picker>

            <Picker selectedValue={priority} onValueChange={setPriority} style={styles.picker}>
              {priorities.map(p => <Picker.Item key={p} label={`Priority: ${p}`} value={p} />)}
            </Picker>

            <View style={styles.modalButtons}>
              <TouchableOpacity onPress={closeModal} style={[styles.modalButton, { backgroundColor: '#ECECEC' }]}>
                <Text style={styles.buttonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={saveTicket} style={[styles.modalButton, { backgroundColor: '#0A84FF' }]}>
                <Text style={[styles.buttonText, { color: '#FFF' }]}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FBFF', padding: 16 },
  header: { fontSize: 28, fontWeight: '700', textAlign: 'center', color: '#1A1A1A', marginTop: 8 },
  subheader: { fontSize: 14, color: '#666', textAlign: 'center', marginBottom: 16 },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 12,
    marginBottom: 12,
    elevation: 2,
  },
  searchInput: { flex: 1, padding: 10, fontSize: 16, color: '#333' },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 30,
    backgroundColor: '#0A84FF',
    borderRadius: 40,
    width: 60,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
  },
  ticketWrapper: { marginBottom: 12 },
  ticketItem: {
    padding: 16,
    borderRadius: 14,
    backgroundColor: '#FFF',
    elevation: 2,
  },
  ticketHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  ticketTitle: { fontSize: 18, fontWeight: '600', color: '#1A1A1A' },
  priorityBadge: { borderRadius: 12, paddingVertical: 4, paddingHorizontal: 8 },
  priorityText: { color: '#FFF', fontSize: 12, fontWeight: '600' },
  ticketDescription: { color: '#555', marginVertical: 6 },
  dateText: { fontSize: 12, color: '#999' },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 10,
    marginTop: 4,
  },
  statusText: { color: '#FFF', fontWeight: '600' },
  rating: { flexDirection: 'row', marginTop: 6 },
  star: { fontSize: 20, color: '#B0BEC5', marginHorizontal: 2 },
  starFilled: { color: '#FFC107' },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 8, gap: 14 },
  emptyState: { alignItems: 'center', marginTop: 60 },
  emptyText: { color: '#999', marginTop: 8, fontSize: 16 },
  bottomModal: { justifyContent: 'flex-end', margin: 0 },
  modalContent: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  modalHeader: { fontSize: 20, fontWeight: '700', marginBottom: 12, textAlign: 'center' },
  input: {
    backgroundColor: '#F5F5F5',
    padding: 12,
    borderRadius: 10,
    fontSize: 16,
    marginBottom: 8,
  },
  picker: { backgroundColor: '#F5F5F5', borderRadius: 10, marginBottom: 8 },
  modalButtons: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  modalButton: { flex: 1, padding: 14, borderRadius: 10, marginHorizontal: 4, alignItems: 'center' },
  buttonText: { fontSize: 16, fontWeight: '600', color: '#1A1A1A' },
});

export default App;
