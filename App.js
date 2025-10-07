import React, { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, Modal, TextInput, Picker, StyleSheet, Alert } from 'react-native';

const App = () => {
  const [tickets, setTickets] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingTicket, setEditingTicket] = useState(null);
  const [title, setTitle] = useState('');
  const [status, setStatus] = useState('To Do');
  const [rating, setRating] = useState(0);

  const statuses = ['To Do', 'In Progress', 'Done'];
  const colors = {
    'To Do': 'red',
    'In Progress': 'blue',
    'Done': 'green',
  };

  const openModal = (ticket = null) => {
    if (ticket) {
      setEditingTicket(ticket);
      setTitle(ticket.title);
      setStatus(ticket.status);
      setRating(ticket.rating);
    } else {
      setEditingTicket(null);
      setTitle('');
      setStatus('To Do');
      setRating(0);
    }
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    setEditingTicket(null);
    setTitle('');
    setStatus('To Do');
    setRating(0);
  };

  const saveTicket = () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Title is required');
      return;
    }

    if (editingTicket) {
      const updatedTickets = tickets.map(t =>
        t.id === editingTicket.id ? { ...t, title, status, rating } : t
      );
      setTickets(updatedTickets);
    } else {
      const newTicket = {
        id: Date.now(),
        title,
        status,
        rating,
      };
      setTickets([...tickets, newTicket]);
    }
    closeModal();
  };

  const deleteTicket = id => {
    Alert.alert(
      'Confirm Delete',
      'Are you sure you want to delete this ticket?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          onPress: () => setTickets(tickets.filter(t => t.id !== id)),
        },
      ]
    );
  };

  const renderStars = rating => {
    return [...Array(5)].map((_, i) => (
      <Text key={i} style={styles.star}>
        {i < rating ? '★' : '☆'}
      </Text>
    ));
  };

  const selectRating = newRating => {
    setRating(newRating);
  };

  const renderTicket = ({ item }) => (
    <View style={styles.ticketItem}>
      <View style={styles.ticketContent}>
        <Text style={styles.ticketTitle}>{item.title}</Text>
        <View style={[styles.statusBadge, { backgroundColor: colors[item.status] }]}>
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
        <View style={styles.rating}>{renderStars(item.rating)}</View>
      </View>
      <View style={styles.actions}>
        <TouchableOpacity onPress={() => openModal(item)} style={styles.actionButton}>
          <Text>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => deleteTicket(item.id)} style={styles.actionButton}>
          <Text>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Ticket Tracker</Text>
      <FlatList
        data={tickets}
        renderItem={renderTicket}
        keyExtractor={item => item.id.toString()}
        style={styles.list}
      />
      <TouchableOpacity style={styles.addButton} onPress={() => openModal()}>
        <Text style={styles.addButtonText}>+ Add Ticket</Text>
      </TouchableOpacity>

      <Modal visible={modalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalHeader}>{editingTicket ? 'Edit Ticket' : 'New Ticket'}</Text>
            <TextInput
              style={styles.input}
              placeholder="Ticket Title"
              value={title}
              onChangeText={setTitle}
            />
            <Picker
              selectedValue={status}
              onValueChange={setStatus}
              style={styles.picker}
            >
              {statuses.map(s => (
                <Picker.Item key={s} label={s} value={s} />
              ))}
            </Picker>
            <View style={styles.ratingSelector}>
              <Text>Rating: </Text>
              {[...Array(5)].map((_, i) => (
                <TouchableOpacity key={i} onPress={() => selectRating(i + 1)}>
                  <Text style={styles.star}>{i < rating ? '★' : '☆'}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.modalButtons}>
              <TouchableOpacity onPress={closeModal} style={styles.modalButton}>
                <Text>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={saveTicket} style={styles.modalButton}>
                <Text>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#fff' },
  header: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
  list: { flex: 1 },
  addButton: { backgroundColor: '#007bff', padding: 15, borderRadius: 5, alignItems: 'center' },
  addButtonText: { color: '#fff', fontSize: 18 },
  ticketItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 10, borderBottomWidth: 1, borderColor: '#ddd' },
  ticketContent: { flex: 1 },
  ticketTitle: { fontSize: 16 },
  statusBadge: { padding: 5, borderRadius: 5, marginTop: 5 },
  statusText: { color: '#fff' },
  rating: { flexDirection: 'row', marginTop: 5 },
  star: { fontSize: 20, color: '#ffd700' },
  actions: { flexDirection: 'row' },
  actionButton: { marginLeft: 10, padding: 5, backgroundColor: '#eee', borderRadius: 5 },
  modalContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.5)' },
  modalContent: { backgroundColor: '#fff', padding: 20, borderRadius: 10, width: '80%' },
  modalHeader: { fontSize: 20, fontWeight: 'bold', marginBottom: 10 },
  input: { borderWidth: 1, borderColor: '#ddd', padding: 10, marginBottom: 10, borderRadius: 5 },
  picker: { borderWidth: 1, borderColor: '#ddd', marginBottom: 10, borderRadius: 5 },
  ratingSelector: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  modalButtons: { flexDirection: 'row', justifyContent: 'space-between' },
  modalButton: { padding: 10, backgroundColor: '#eee', borderRadius: 5 },
});

export default App;
