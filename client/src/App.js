import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './index.css';

// API Base URL (configurable for deployment)
const API_BASE_URL = process.env.REACT_APP_API_URL || '';
const API_URL = `${API_BASE_URL}/api`;
const UPLOADS_URL = `${API_BASE_URL}/uploads`;

function App() {
  const [activeTab, setActiveTab] = useState('tasks');
  const [tasks, setTasks] = useState([]);
  const [transitions, setTransitions] = useState([]);
  const [users, setUsers] = useState([]);
  const [locations, setLocations] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('');
  const [alert, setAlert] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [tasksRes, transitionsRes, usersRes, locationsRes, programsRes] = await Promise.all([
        axios.get(`${API_URL}/tasks`),
        axios.get(`${API_URL}/transitions`),
        axios.get(`${API_URL}/users`),
        axios.get(`${API_URL}/locations`),
        axios.get(`${API_URL}/programs`)
      ]);
      setTasks(tasksRes.data);
      setTransitions(transitionsRes.data);
      setUsers(usersRes.data);
      setLocations(locationsRes.data);
      setPrograms(programsRes.data);
    } catch (error) {
      showAlert('Erreur lors du chargement des données', 'error');
    }
  };

  const showAlert = (message, type = 'success') => {
    setAlert({ message, type });
    setTimeout(() => setAlert(null), 5000);
  };

  const openModal = (type) => {
    setModalType(type);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setModalType('');
  };

  const handleSendAllEmails = async () => {
    if (!window.confirm('Envoyer les plannings à tous les titulaires ?\n\nUne sauvegarde statique de la base de données sera créée après l\'envoi.')) return;
    try {
      const response = await axios.post(`${API_URL}/email/send-all`);
      showAlert(response.data.message, 'success');
      
      // Sauvegarde statique après envoi
      const backupResponse = await axios.post(`${API_URL}/admin/backup`);
      showAlert(`✅ ${response.data.message}\n💾 ${backupResponse.data.message}`, 'success');
    } catch (error) {
      showAlert('Erreur: ' + (error.response?.data?.message || error.message), 'error');
    }
  };

  const stats = {
    totalTasks: tasks.length,
    totalUsers: users.length,
    ocs: users.filter(u => u.role === 'OC').length,
    cdms: users.filter(u => u.role === 'CDM').length,
    totalLocations: locations.length,
    pendingTasks: tasks.filter(t => t.status === 'pending').length
  };

  return (
    <div className="app">
      <nav className="navbar">
        <div className="navbar-content">
          <div className="navbar-brand">
            <img src="/logo.jpg" alt="JOBS 2026" style={{height: '40px', marginRight: '15px', borderRadius: '4px'}} />
            <span>JOBS 2026</span>
          </div>
          <div className="navbar-actions">
            <button className="btn btn-primary" onClick={() => openModal('task')}>
              ➕ Nouvelle Tâche
            </button>
            <button className="btn btn-success" onClick={() => openModal('transition')}>
              🔄 Nouvelle Transition
            </button>
            <button className="btn btn-success" onClick={() => openModal('user')}>
              👤 Nouveau Titulaire
            </button>
            <button className="btn btn-info" onClick={() => openModal('location')}>
              📍 Nouvel Emplacement
            </button>
            <button className="btn btn-warning" onClick={handleSendAllEmails}>
              📧 Envoyer Plannings
            </button>
          </div>
        </div>
      </nav>

      <div className="container">
        {alert && (
          <div className={`alert alert-${alert.type}`}>
            {alert.message}
          </div>
        )}

        <div className="stats-grid">
          <div className="stat-card primary">
            <div>📋 Tâches</div>
            <h3>{stats.totalTasks}</h3>
          </div>
          <div className="stat-card success">
            <div>👥 Titulaires</div>
            <h3>{stats.totalUsers}</h3>
            <small>OCs: {stats.ocs} | CDMs: {stats.cdms}</small>
          </div>
          <div className="stat-card info">
            <div>📍 Emplacements</div>
            <h3>{stats.totalLocations}</h3>
          </div>
          <div className="stat-card warning">
            <div>⏳ En attente</div>
            <h3>{stats.pendingTasks}</h3>
          </div>
        </div>

        <div className="tabs">
          <button 
            className={`tab ${activeTab === 'tasks' ? 'active' : ''}`}
            onClick={() => setActiveTab('tasks')}
          >
            📋 Toutes les tâches
          </button>
          <button 
            className={`tab ${activeTab === 'locations' ? 'active' : ''}`}
            onClick={() => setActiveTab('locations')}
          >
            📍 Emplacements
          </button>
          <button 
            className={`tab ${activeTab === 'admin' ? 'active' : ''}`}
            onClick={() => setActiveTab('admin')}
          >
            🔐 Administration
          </button>
        </div>

        {activeTab === 'tasks' && (
          <TasksTable tasks={tasks} users={users} locations={locations} onRefresh={loadData} showAlert={showAlert} />
        )}

        {activeTab === 'locations' && (
          <LocationsGrid locations={locations} onRefresh={loadData} showAlert={showAlert} />
        )}

        {activeTab === 'admin' && (
          <AdminPanel tasks={tasks} transitions={transitions} users={users} locations={locations} onRefresh={loadData} showAlert={showAlert} />
        )}
      </div>

      {showModal && (
        <Modal type={modalType} onClose={closeModal} onSuccess={() => { closeModal(); loadData(); }} users={users} locations={locations} tasks={tasks} transitions={transitions} programs={programs} showAlert={showAlert} />
      )}

      <footer className="footer">
        <p>&copy; 2026 JOBS 2026 - Système de Gestion et Dispatching de Tâches</p>
      </footer>
    </div>
  );
}

function TransitionsManagement({ transitions, users, locations, tasks, onRefresh, showAlert }) {
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});

  const handleEdit = (transition) => {
    setEditingId(transition.id);
    setEditForm({
      title: transition.title,
      description: transition.description || '',
      date: transition.date,
      time: transition.time,
      duration: transition.duration,
      locationId: transition.locationId || '',
      assignedToId: transition.assignedToId || '',
      relatedTaskId: transition.relatedTaskId || ''
    });
  };

  const handleSaveEdit = async (id) => {
    try {
      await axios.put(`${API_URL}/transitions/${id}`, editForm);
      showAlert('✅ Transition mise à jour', 'success');
      setEditingId(null);
      onRefresh();
    } catch (error) {
      showAlert('❌ Erreur lors de la mise à jour', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer cette transition ?')) return;
    try {
      await axios.delete(`${API_URL}/transitions/${id}`);
      showAlert('✅ Transition supprimée', 'success');
      onRefresh();
    } catch (error) {
      showAlert('❌ Erreur lors de la suppression', 'error');
    }
  };

  const groupByDate = () => {
    const grouped = {};
    transitions.forEach(t => {
      if (!grouped[t.date]) grouped[t.date] = [];
      grouped[t.date].push(t);
    });
    return grouped;
  };

  const transitionsByDate = groupByDate();

  return (
    <div className="admin-section">
      <div className="admin-card">
        <h3>🔄 Gestion des Transitions</h3>
        <p>Les transitions sont des périodes entre les tâches (pauses, déplacements, etc.) envoyées aux titulaires concernés.</p>
        
        {transitions.length === 0 ? (
          <div className="empty-state" style={{marginTop: '30px'}}>
            <div className="empty-state-icon">🔄</div>
            <h3>Aucune transition</h3>
            <p>Cliquez sur "Nouvelle Transition" pour ajouter une transition</p>
          </div>
        ) : (
          <div style={{marginTop: '20px'}}>
            {Object.keys(transitionsByDate).sort().map(date => (
              <div key={date} style={{marginBottom: '30px'}}>
                <h4 style={{color: '#2c3e50', marginBottom: '15px', borderBottom: '2px solid #4caf50', paddingBottom: '5px'}}>
                  📅 {new Date(date + 'T00:00:00').toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </h4>
                
                {transitionsByDate[date].sort((a, b) => a.time.localeCompare(b.time)).map(transition => (
                  <div key={transition.id} style={{
                    backgroundColor: '#e8f5e9',
                    padding: '15px',
                    marginBottom: '15px',
                    borderLeft: '4px solid #4caf50',
                    borderRadius: '4px',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                  }}>
                    {editingId === transition.id ? (
                      <div>
                        <div className="form-group" style={{marginBottom: '10px'}}>
                          <input 
                            className="form-control" 
                            value={editForm.title} 
                            onChange={(e) => setEditForm({...editForm, title: e.target.value})}
                            placeholder="Titre"
                          />
                        </div>
                        <div className="form-group" style={{marginBottom: '10px'}}>
                          <textarea 
                            className="form-control" 
                            value={editForm.description} 
                            onChange={(e) => setEditForm({...editForm, description: e.target.value})}
                            placeholder="Description"
                            rows="2"
                          />
                        </div>
                        <div style={{display: 'flex', gap: '10px', marginBottom: '10px'}}>
                          <input 
                            type="time" 
                            className="form-control" 
                            value={editForm.time} 
                            onChange={(e) => setEditForm({...editForm, time: e.target.value})}
                            style={{flex: 1}}
                          />
                          <input 
                            type="number" 
                            className="form-control" 
                            value={editForm.duration} 
                            onChange={(e) => setEditForm({...editForm, duration: e.target.value})}
                            placeholder="Durée (min)"
                            style={{flex: 1}}
                          />
                        </div>
                        <div style={{display: 'flex', gap: '10px', marginBottom: '10px'}}>
                          <select 
                            className="form-control" 
                            value={editForm.locationId} 
                            onChange={(e) => setEditForm({...editForm, locationId: e.target.value})}
                            style={{flex: 1}}
                          >
                            <option value="">Emplacement (facultatif)</option>
                            {locations.map(loc => (
                              <option key={loc.id} value={loc.id}>{loc.name}</option>
                            ))}
                          </select>
                          <select 
                            className="form-control" 
                            value={editForm.assignedToId} 
                            onChange={(e) => setEditForm({...editForm, assignedToId: e.target.value})}
                            style={{flex: 1}}
                          >
                            <option value="">Titulaire (facultatif)</option>
                            <optgroup label="OCs">
                              {users.filter(u => u.role === 'OC').map(user => (
                                <option key={user.id} value={user.id}>{user.name}</option>
                              ))}
                            </optgroup>
                            <optgroup label="CDMs">
                              {users.filter(u => u.role === 'CDM').map(user => (
                                <option key={user.id} value={user.id}>{user.name}</option>
                              ))}
                            </optgroup>
                          </select>
                        </div>
                        <div style={{display: 'flex', gap: '10px'}}>
                          <button className="btn btn-success" onClick={() => handleSaveEdit(transition.id)}>💾 Enregistrer</button>
                          <button className="btn btn-secondary" onClick={() => setEditingId(null)}>❌ Annuler</button>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px'}}>
                          <div style={{flex: 1}}>
                            <div style={{fontSize: '16px', fontWeight: 'bold', color: '#2e7d32', marginBottom: '5px'}}>
                              🔄 {transition.title}
                            </div>
                            <div style={{color: '#555', fontSize: '14px'}}>
                              <div><strong>🕐 Horaire:</strong> {transition.time} (⏱️ {transition.duration} min)</div>
                              {transition.location && <div><strong>📍 Lieu:</strong> {transition.location.name}</div>}
                              {transition.assignedUser && <div><strong>👤 Assigné à:</strong> {transition.assignedUser.name} ({transition.assignedUser.role})</div>}
                              {transition.relatedTask && <div><strong>🔗 Tâche liée:</strong> {transition.relatedTask.title}</div>}
                              {transition.description && <div style={{marginTop: '5px'}}><strong>📝 Description:</strong> {transition.description}</div>}
                            </div>
                          </div>
                          <div style={{display: 'flex', gap: '5px'}}>
                            <button className="btn btn-sm btn-info" onClick={() => handleEdit(transition)}>✏️ Modifier</button>
                            <button className="btn btn-sm btn-danger" onClick={() => handleDelete(transition.id)}>🗑️</button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function TasksTable({ tasks, users, locations, onRefresh, showAlert }) {
  const [viewMode, setViewMode] = useState('kanban'); // 'kanban' ou 'table'
  const [editingTask, setEditingTask] = useState(null);
  const [filterStatus, setFilterStatus] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const deleteTask = async (id) => {
    if (!window.confirm('Supprimer cette tâche ?')) return;
    try {
      await axios.delete(`${API_URL}/tasks/${id}`);
      showAlert('✅ Tâche supprimée avec succès');
      onRefresh();
    } catch (error) {
      showAlert('❌ Erreur lors de la suppression', 'error');
    }
  };

  const updateTaskStatus = async (taskId, newStatus) => {
    try {
      const task = tasks.find(t => t.id === taskId);
      await axios.put(`${API_URL}/tasks/${taskId}`, {
        ...task,
        status: newStatus
      });
      showAlert('✅ Statut mis à jour');
      onRefresh();
    } catch (error) {
      showAlert('❌ Erreur lors de la mise à jour', 'error');
    }
  };

  const updateTask = async (taskId, updates) => {
    try {
      const task = tasks.find(t => t.id === taskId);
      await axios.put(`${API_URL}/tasks/${taskId}`, {
        ...task,
        ...updates
      });
      showAlert('✅ Tâche mise à jour');
      setEditingTask(null);
      onRefresh();
    } catch (error) {
      showAlert('❌ Erreur lors de la mise à jour', 'error');
    }
  };

  const getFilteredTasks = () => {
    return tasks.filter(task => {
      const matchesStatus = !filterStatus || task.status === filterStatus;
      const matchesDate = !filterDate || task.date === filterDate;
      const matchesSearch = !searchQuery || 
        task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.assignedTo?.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.location?.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesStatus && matchesDate && matchesSearch;
    });
  };

  const filteredTasks = getFilteredTasks();
  const tasksByStatus = {
    pending: filteredTasks.filter(t => t.status === 'pending'),
    in_progress: filteredTasks.filter(t => t.status === 'in_progress'),
    completed: filteredTasks.filter(t => t.status === 'completed')
  };

  const stats = {
    total: tasks.length,
    pending: tasks.filter(t => t.status === 'pending').length,
    in_progress: tasks.filter(t => t.status === 'in_progress').length,
    completed: tasks.filter(t => t.status === 'completed').length,
    completionRate: tasks.length > 0 ? Math.round((tasks.filter(t => t.status === 'completed').length / tasks.length) * 100) : 0
  };

  if (tasks.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">📋</div>
        <h3>Aucune tâche</h3>
        <p>Cliquez sur "Nouvelle Tâche" pour commencer</p>
      </div>
    );
  }

  return (
    <div style={{padding: '20px 0'}}>
      {/* Stats Dashboard */}
      <div className="stats-grid" style={{marginBottom: '25px'}}>
        <div className="stat-card" style={{background: 'linear-gradient(135deg, #7D1F29 0%, #5A1520 100%)', color: 'white'}}>
          <div className="stat-icon">📊</div>
          <div className="stat-value">{stats.total}</div>
          <div className="stat-label">Total Tâches</div>
        </div>
        <div className="stat-card" style={{background: 'linear-gradient(135deg, #ffc107 0%, #ff9800 100%)', color: '#333'}}>
          <div className="stat-icon">⏳</div>
          <div className="stat-value">{stats.pending}</div>
          <div className="stat-label">En Attente</div>
        </div>
        <div className="stat-card" style={{background: 'linear-gradient(135deg, #0dcaf0 0%, #0891b2 100%)', color: 'white'}}>
          <div className="stat-icon">🔄</div>
          <div className="stat-value">{stats.in_progress}</div>
          <div className="stat-label">En Cours</div>
        </div>
        <div className="stat-card" style={{background: 'linear-gradient(135deg, #198754 0%, #146c43 100%)', color: 'white'}}>
          <div className="stat-icon">✅</div>
          <div className="stat-value">{stats.completed}</div>
          <div className="stat-label">Terminées</div>
        </div>
        <div className="stat-card" style={{background: 'linear-gradient(135deg, #D4AF37 0%, #C5A028 100%)', color: '#333'}}>
          <div className="stat-icon">📈</div>
          <div className="stat-value">{stats.completionRate}%</div>
          <div className="stat-label">Taux de Complétion</div>
        </div>
      </div>

      {/* Filters and Search */}
      <div style={{background: 'white', padding: '20px', borderRadius: '12px', marginBottom: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)'}}>
        <div style={{display: 'flex', gap: '15px', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between'}}>
          <div style={{display: 'flex', gap: '15px', flex: 1, flexWrap: 'wrap'}}>
            <div className="form-group" style={{flex: '1', minWidth: '200px', margin: 0}}>
              <input
                type="text"
                className="form-control"
                placeholder="🔍 Rechercher une tâche..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <select className="form-control" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} style={{flex: '0 0 150px'}}>
              <option value="">Tous les statuts</option>
              <option value="pending">En attente</option>
              <option value="in_progress">En cours</option>
              <option value="completed">Terminé</option>
            </select>
            <input
              type="date"
              className="form-control"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              style={{flex: '0 0 150px'}}
            />
          </div>
          <div style={{display: 'flex', gap: '10px'}}>
            <button 
              className={`btn ${viewMode === 'kanban' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setViewMode('kanban')}
              style={{padding: '0.5rem 1rem'}}
            >
              📋 Kanban
            </button>
            <button 
              className={`btn ${viewMode === 'table' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setViewMode('table')}
              style={{padding: '0.5rem 1rem'}}
            >
              📊 Tableau
            </button>
          </div>
        </div>
      </div>

      {/* Kanban View */}
      {viewMode === 'kanban' && (
        <div className="kanban-board">
          <div className="kanban-column">
            <div className="kanban-header" style={{background: 'linear-gradient(135deg, #ffc107 0%, #ff9800 100%)'}}>
              <span>⏳ En Attente</span>
              <span className="kanban-count">{tasksByStatus.pending.length}</span>
            </div>
            <div className="kanban-cards">
              {tasksByStatus.pending.map(task => (
                <TaskCard 
                  key={task.id} 
                  task={task} 
                  users={users} 
                  locations={locations}
                  onStatusChange={updateTaskStatus}
                  onUpdate={updateTask}
                  onDelete={deleteTask}
                  editingTask={editingTask}
                  setEditingTask={setEditingTask}
                />
              ))}
            </div>
          </div>
          <div className="kanban-column">
            <div className="kanban-header" style={{background: 'linear-gradient(135deg, #0dcaf0 0%, #0891b2 100%)'}}>
              <span>🔄 En Cours</span>
              <span className="kanban-count">{tasksByStatus.in_progress.length}</span>
            </div>
            <div className="kanban-cards">
              {tasksByStatus.in_progress.map(task => (
                <TaskCard 
                  key={task.id} 
                  task={task} 
                  users={users} 
                  locations={locations}
                  onStatusChange={updateTaskStatus}
                  onUpdate={updateTask}
                  onDelete={deleteTask}
                  editingTask={editingTask}
                  setEditingTask={setEditingTask}
                />
              ))}
            </div>
          </div>
          <div className="kanban-column">
            <div className="kanban-header" style={{background: 'linear-gradient(135deg, #198754 0%, #146c43 100%)'}}>
              <span>✅ Terminées</span>
              <span className="kanban-count">{tasksByStatus.completed.length}</span>
            </div>
            <div className="kanban-cards">
              {tasksByStatus.completed.map(task => (
                <TaskCard 
                  key={task.id} 
                  task={task} 
                  users={users} 
                  locations={locations}
                  onStatusChange={updateTaskStatus}
                  onUpdate={updateTask}
                  onDelete={deleteTask}
                  editingTask={editingTask}
                  setEditingTask={setEditingTask}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Table View */}
      {viewMode === 'table' && (
        <div className="table-container"
>
          <table>
        <thead>
          <tr>
            <th>Titre</th>
            <th>Date</th>
            <th>Heure</th>
            <th>Emplacement</th>
            <th>Titulaire</th>
            <th>Rôle</th>
            <th>Statut</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {tasks.map(task => (
            <tr key={task.id}>
              <td><strong>{task.title}</strong></td>
              <td>{new Date(task.date).toLocaleDateString('fr-FR')}</td>
              <td>{task.time}</td>
              <td>📍 {task.location?.name}</td>
              <td>👤 {task.assignedTo?.name}</td>
              <td>
                <span className={`badge badge-${task.assignedTo?.role.toLowerCase()}`}>
                  {task.assignedTo?.role}
                </span>
              </td>
              <td>
                <span className={`badge badge-${task.status.replace('_', '-')}`}>
                  {task.status === 'pending' ? 'En attente' :
                   task.status === 'in_progress' ? 'En cours' :
                   task.status === 'completed' ? 'Terminé' : 'Annulé'}
                </span>
              </td>
              <td>
                <button className="btn btn-sm btn-danger" onClick={() => deleteTask(task.id)}>
                  🗑️
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
      )}
    </div>
  );
}

function TaskCard({ task, users, locations, onStatusChange, onUpdate, onDelete, editingTask, setEditingTask }) {
  const [showActions, setShowActions] = useState(false);
  const isEditing = editingTask === task.id;

  const statusOptions = [
    { value: 'pending', label: 'En attente', icon: '⏳', color: '#ffc107' },
    { value: 'in_progress', label: 'En cours', icon: '🔄', color: '#0dcaf0' },
    { value: 'completed', label: 'Terminé', icon: '✅', color: '#198754' }
  ];

  const getCurrentStatusOption = () => statusOptions.find(s => s.value === task.status);

  return (
    <div 
      className="task-card"
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
      style={{
        borderLeft: `4px solid ${getCurrentStatusOption()?.color}`,
        opacity: task.status === 'completed' ? 0.8 : 1
      }}
    >
      {/* Checkbox pour marquer comme terminé */}
      <div style={{position: 'absolute', top: '10px', right: '10px'}}>
        <input
          type="checkbox"
          checked={task.status === 'completed'}
          onChange={(e) => onStatusChange(task.id, e.target.checked ? 'completed' : 'pending')}
          style={{width: '20px', height: '20px', cursor: 'pointer'}}
          title="Marquer comme terminé"
        />
      </div>

      <div style={{paddingRight: '30px'}}>
        <h4 style={{
          color: '#7D1F29',
          margin: '0 0 10px 0',
          fontSize: '16px',
          fontWeight: '700',
          textDecoration: task.status === 'completed' ? 'line-through' : 'none'
        }}>
          {task.title}
        </h4>

        <div style={{fontSize: '13px', color: '#666', marginBottom: '8px'}}>
          📅 {new Date(task.date + 'T00:00:00').toLocaleDateString('fr-FR', { weekday: 'short', day: '2-digit', month: 'short' })} • 🕐 {task.time}
        </div>

        <div style={{fontSize: '13px', color: '#666', marginBottom: '8px'}}>
          📍 {task.location?.name}
        </div>

        {task.transition && (
          <div style={{
            fontSize: '12px',
            color: '#6d5d0f',
            marginBottom: '8px',
            padding: '6px 8px',
            borderRadius: '4px',
            backgroundColor: '#fff9e6',
            borderLeft: '3px solid #D4AF37'
          }}>
            <div style={{fontWeight: '600'}}>
              🔄 Transition avant tâche : {task.transition.title}
            </div>
            <div>
              🕐 {task.transition.time} {task.transition.duration ? `(${task.transition.duration} min)` : ''}
              {task.transition.location?.name && ` • 📍 ${task.transition.location.name}`}
            </div>
          </div>
        )}

        <div style={{display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px'}}>
          <span style={{fontSize: '13px'}}>👤</span>
          {isEditing ? (
            <select
              className="form-control"
              value={task.assignedToId}
              onChange={(e) => onUpdate(task.id, { assignedToId: parseInt(e.target.value) })}
              style={{fontSize: '12px', padding: '4px'}}
            >
              {users.map(user => (
                <option key={user.id} value={user.id}>
                  {user.name} ({user.role})
                </option>
              ))}
            </select>
          ) : (
            <span style={{fontSize: '13px', fontWeight: '500'}}>{task.assignedTo?.name}</span>
          )}
          <span className={`badge badge-${task.assignedTo?.role.toLowerCase().replace(' ', '-')}`} style={{fontSize: '11px'}}>
            {task.assignedTo?.role}
          </span>
        </div>

        {task.description && (
          <div style={{fontSize: '12px', color: '#888', marginBottom: '10px', fontStyle: 'italic'}}>
            "{task.description}"
          </div>
        )}

        {/* Status Selector */}
        <div style={{marginTop: '12px'}}>
          {isEditing ? (
            <select
              className="form-control"
              value={task.status}
              onChange={(e) => onUpdate(task.id, { status: e.target.value })}
              style={{fontSize: '12px', padding: '6px'}}
            >
              {statusOptions.map(opt => (
                <option key={opt.value} value={opt.value}>
                  {opt.icon} {opt.label}
                </option>
              ))}
            </select>
          ) : (
            <span 
              className={`badge badge-${task.status.replace('_', '-')}`}
              style={{cursor: 'pointer', padding: '6px 12px'}}
              onClick={() => {
                const currentIndex = statusOptions.findIndex(s => s.value === task.status);
                const nextStatus = statusOptions[(currentIndex + 1) % statusOptions.length];
                onStatusChange(task.id, nextStatus.value);
              }}
              title="Cliquez pour changer le statut"
            >
              {getCurrentStatusOption()?.icon} {getCurrentStatusOption()?.label}
            </span>
          )}
        </div>
      </div>

      {/* Actions rapides */}
      {showActions && (
        <div style={{
          marginTop: '12px',
          paddingTop: '12px',
          borderTop: '1px solid #eee',
          display: 'flex',
          gap: '8px',
          justifyContent: 'flex-end'
        }}>
          <button
            className="btn btn-sm btn-primary"
            onClick={() => setEditingTask(isEditing ? null : task.id)}
            style={{fontSize: '11px', padding: '4px 8px'}}
          >
            {isEditing ? '💾 Sauvegarder' : '✏️ Modifier'}
          </button>
          <button
            className="btn btn-sm btn-danger"
            onClick={() => onDelete(task.id)}
            style={{fontSize: '11px', padding: '4px 8px'}}
          >
            🗑️
          </button>
        </div>
      )}
    </div>
  );
}

function LocationsGrid({ locations, onRefresh, showAlert }) {
  if (locations.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">📍</div>
        <h3>Aucun emplacement</h3>
        <p>Cliquez sur "Nouvel Emplacement" pour commencer</p>
      </div>
    );
  }

  return (
    <div className="card-grid">
      {locations.map(location => (
        <div key={location.id} className="card">
          {location.photo && (
          <img 
            src={`${UPLOADS_URL}/${location.photo}`} 
            alt={location.name}
            className="card-image"
          />
          )}
          <div className="card-body">
            <h3 className="card-title">📍 {location.name}</h3>
            <div className="card-text">
              {location.address && <p>📫 {location.address}</p>}
              {location.description && <p>{location.description}</p>}
              <p>📋 {location.tasks?.length || 0} tâche(s)</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function Modal({ type, onClose, onSuccess, users, locations, tasks, transitions, programs, showAlert }) {
  const [formData, setFormData] = useState({});
  const [preview, setPreview] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData(prev => ({ ...prev, photo: file }));
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (type === 'task') {
        if (!formData.title || !formData.date || !formData.time || !formData.locationId || !formData.assignedToId) {
          showAlert('❌ Veuillez remplir tous les champs obligatoires', 'error');
          return;
        }
        await axios.post(`${API_URL}/tasks`, formData);
        showAlert('✅ Tâche créée avec succès', 'success');
      } else if (type === 'transition') {
        if (!formData.title || !formData.date || !formData.time) {
          showAlert('❌ Veuillez remplir tous les champs obligatoires', 'error');
          return;
        }
        await axios.post(`${API_URL}/transitions`, formData);
        showAlert('✅ Transition créée avec succès', 'success');
      } else if (type === 'user') {
        if (!formData.name || !formData.email || !formData.role) {
          showAlert('❌ Veuillez remplir tous les champs obligatoires', 'error');
          return;
        }
        await axios.post(`${API_URL}/users`, formData);
        showAlert('✅ Titulaire ajouté avec succès', 'success');
      } else if (type === 'location') {
        if (!formData.name) {
          showAlert('❌ Le nom de l\'emplacement est obligatoire', 'error');
          return;
        }
        const data = new FormData();
        Object.keys(formData).forEach(key => {
          data.append(key, formData[key]);
        });
        await axios.post(`${API_URL}/locations`, data, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        showAlert('✅ Emplacement ajouté avec succès', 'success');
      }
      onSuccess();
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Erreur lors de la création';
      showAlert('❌ ' + errorMessage, 'error');
      console.error('Erreur:', error);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">
            {type === 'task' ? '➕ Nouvelle Tâche' : 
             type === 'transition' ? '🔄 Nouvelle Transition' :
             type === 'user' ? '👤 Nouveau Titulaire' : 
             '📍 Nouvel Emplacement'}
          </h2>
          <button className="close-btn" onClick={onClose}>&times;</button>
        </div>

        <form onSubmit={handleSubmit}>
          {type === 'transition' && (
            <>
              <div className="form-group">
                <label className="form-label">Titre *</label>
                <input className="form-control" name="title" placeholder="Ex: Pause café" required onChange={handleChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-control" name="description" rows="3" placeholder="Détails de la transition..." onChange={handleChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Date *</label>
                <input type="date" className="form-control" name="date" required onChange={handleChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Heure *</label>
                <input type="time" className="form-control" name="time" required onChange={handleChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Durée (minutes) *</label>
                <input type="number" className="form-control" name="duration" defaultValue="30" min="1" required onChange={handleChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Emplacement</label>
                <select className="form-control" name="locationId" onChange={handleChange}>
                  <option value="">Aucun (facultatif)</option>
                  {locations.map(loc => (
                    <option key={loc.id} value={loc.id}>{loc.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Tâche associée</label>
                <select className="form-control" name="relatedTaskId" onChange={handleChange}>
                  <option value="">Aucune (facultatif)</option>
                  {tasks.map(task => (
                    <option key={task.id} value={task.id}>{task.title} - {task.date} {task.time}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Assigner à un titulaire</label>
                <select className="form-control" name="assignedToId" onChange={handleChange}>
                  <option value="">Aucun (facultatif)</option>
                  <optgroup label="OCs">
                    {users.filter(u => u.role === 'OC').map(user => (
                      <option key={user.id} value={user.id}>{user.name}</option>
                    ))}
                  </optgroup>
                  <optgroup label="CDMs">
                    {users.filter(u => u.role === 'CDM').map(user => (
                      <option key={user.id} value={user.id}>{user.name}</option>
                    ))}
                  </optgroup>
                </select>
              </div>
            </>
          )}
          {type === 'task' && (
            <>
              <div className="form-group">
                <label className="form-label">Titre *</label>
                <input className="form-control" name="title" required onChange={handleChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-control" name="description" onChange={handleChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Date *</label>
                <input type="date" className="form-control" name="date" required onChange={handleChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Heure *</label>
                <input type="time" className="form-control" name="time" required onChange={handleChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Emplacement *</label>
                <select className="form-control" name="locationId" required onChange={handleChange}>
                  <option value="">Sélectionner...</option>
                  {locations.map(loc => (
                    <option key={loc.id} value={loc.id}>{loc.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Titulaire *</label>
                <select className="form-control" name="assignedToId" required onChange={handleChange}>
                  <option value="">Sélectionner...</option>
                  <optgroup label="Bureau exécutif">
                    {users.filter(u => u.role === 'Bureau exécutif').map(user => (
                      <option key={user.id} value={user.id}>{user.name} {user.position ? `(${user.position})` : ''}</option>
                    ))}
                  </optgroup>
                  <optgroup label="OCs">
                    {users.filter(u => u.role === 'OC').map(user => (
                      <option key={user.id} value={user.id}>{user.name}</option>
                    ))}
                  </optgroup>
                  <optgroup label="CDMs">
                    {users.filter(u => u.role === 'CDM').map(user => (
                      <option key={user.id} value={user.id}>{user.name}</option>
                    ))}
                  </optgroup>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Transition avant la tâche</label>
                <select className="form-control" name="transitionId" onChange={handleChange}>
                  <option value="">Aucune transition</option>
                  {tasks.length > 0 && (
                    <optgroup label="Transitions disponibles">
                      {transitions.filter(t => {
                        // Filtrer les transitions qui sont à la même date ou avant
                        const transitionDate = new Date(t.date + 'T' + t.time);
                        const taskDate = formData.date ? new Date(formData.date + 'T' + (formData.time || '00:00')) : null;
                        return !taskDate || transitionDate <= taskDate;
                      }).sort((a, b) => {
                        const dateA = new Date(a.date + 'T' + a.time);
                        const dateB = new Date(b.date + 'T' + b.time);
                        return dateB - dateA;
                      }).map(transition => (
                        <option key={transition.id} value={transition.id}>
                          {transition.title} - {new Date(transition.date + 'T00:00:00').toLocaleDateString('fr-FR')} à {transition.time} ({transition.duration}min)
                        </option>
                      ))}
                    </optgroup>
                  )}
                </select>
                <small style={{color: '#666', fontSize: '12px'}}>Sélectionnez la transition qui précède cette tâche (pause, déplacement, etc.)</small>
              </div>
              <div className="form-group">
                <label className="form-label">Partie du programme</label>
                <select className="form-control" name="programId" onChange={handleChange}>
                  <option value="">Aucune partie du programme</option>
                  {programs && programs.length > 0 && (
                    <>
                      <optgroup label="7 février 2026">
                        {programs.filter(p => p.date === '2026-02-07').sort((a, b) => a.startTime.localeCompare(b.startTime)).map(program => (
                          <option key={program.id} value={program.id}>
                            {program.title} ({program.startTime} - {program.endTime})
                          </option>
                        ))}
                      </optgroup>
                      <optgroup label="8 février 2026">
                        {programs.filter(p => p.date === '2026-02-08').sort((a, b) => a.startTime.localeCompare(b.startTime)).map(program => (
                          <option key={program.id} value={program.id}>
                            {program.title} ({program.startTime} - {program.endTime})
                          </option>
                        ))}
                      </optgroup>
                    </>
                  )}
                </select>
                <small style={{color: '#666', fontSize: '12px'}}>Associez cette tâche à une partie du programme (cérémonie, atelier, etc.)</small>
              </div>
            </>
          )}

          {type === 'user' && (
            <>
              <div className="form-group">
                <label className="form-label">Nom *</label>
                <input className="form-control" name="name" required onChange={handleChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Email *</label>
                <input type="email" className="form-control" name="email" required onChange={handleChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Téléphone</label>
                <input type="tel" className="form-control" name="phone" onChange={handleChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Rôle *</label>
                <select className="form-control" name="role" required onChange={handleChange}>
                  <option value="">Sélectionner...</option>
                  <option value="OC">OC (Organisateur de Comité)</option>
                  <option value="CDM">CDM (Chef de Mission)</option>
                  <option value="Bureau exécutif">Bureau exécutif</option>
                </select>
              </div>
            </>
          )}

          {type === 'location' && (
            <>
              <div className="form-group">
                <label className="form-label">Nom *</label>
                <input className="form-control" name="name" required onChange={handleChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Adresse</label>
                <input className="form-control" name="address" onChange={handleChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-control" name="description" onChange={handleChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Photo</label>
                <input type="file" className="form-control" accept="image/*" onChange={handleFileChange} />
                {preview && <img src={preview} alt="Preview" className="preview-image" />}
              </div>
            </>
          )}

          <div style={{display: 'flex', gap: '1rem', justifyContent: 'flex-end'}}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Annuler
            </button>
            <button type="submit" className="btn btn-primary">
              Créer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function UsersManagement({ users, tasks, onRefresh, showAlert }) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [newUser, setNewUser] = useState({ name: '', email: '', phone: '', role: 'OC', position: '' });
  const [editForm, setEditForm] = useState({});

  const handleAddUser = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/users`, newUser);
      showAlert('✅ Utilisateur ajouté avec succès', 'success');
      setNewUser({ name: '', email: '', phone: '', role: 'OC', position: '' });
      setShowAddForm(false);
      onRefresh();
    } catch (error) {
      showAlert('❌ ' + (error.response?.data?.message || 'Erreur lors de l\'ajout'), 'error');
    }
  };

  const handleEditUser = async (userId) => {
    try {
      await axios.put(`${API_URL}/users/${userId}`, editForm);
      showAlert('✅ Utilisateur mis à jour', 'success');
      setEditingUser(null);
      setEditForm({});
      onRefresh();
    } catch (error) {
      showAlert('❌ ' + (error.response?.data?.message || 'Erreur lors de la modification'), 'error');
    }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm('⚠️ Supprimer ce titulaire ? Toutes les tâches associées seront également supprimées.')) return;
    try {
      await axios.delete(`${API_URL}/users/${id}`);
      showAlert('✅ Titulaire supprimé', 'success');
      onRefresh();
    } catch (error) {
      showAlert('❌ ' + (error.response?.data?.message || 'Erreur lors de la suppression'), 'error');
    }
  };

  const startEdit = (user) => {
    setEditingUser(user.id);
    setEditForm({
      name: user.name,
      email: user.email,
      phone: user.phone || '',
      role: user.role,
      position: user.position || ''
    });
  };

  const positionOptions = [
    'Président',
    'Secrétaire Générale',
    'Trésorier',
    'Responsable événementiel',
    'Responsable SI',
    'Responsable audit',
    'Responsable Conseil',
    'Responsable expansion et intégration',
    'Responsable Affaires étrangères'
  ];

  return (
    <div>
      <div className="admin-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div>
            <h3>👥 Gestion des Utilisateurs</h3>
            <p style={{color: '#666', marginTop: '5px'}}>Total: {users.length} utilisateurs ({users.filter(u => u.role === 'OC').length} OCs, {users.filter(u => u.role === 'CDM').length} CDMs)</p>
          </div>
          <button 
            className="btn btn-primary"
            onClick={() => setShowAddForm(!showAddForm)}
          >
            {showAddForm ? '❌ Annuler' : '➕ Ajouter Utilisateur'}
          </button>
        </div>

        {showAddForm && (
          <div style={{
            backgroundColor: '#f8f9fa',
            padding: '20px',
            borderRadius: '8px',
            marginBottom: '20px',
            border: '2px solid var(--primary-color)'
          }}>
            <h4 style={{marginBottom: '15px'}}>➕ Nouvel Utilisateur</h4>
            <form onSubmit={handleAddUser}>
              <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '15px'}}>
                <div className="form-group">
                  <label className="form-label">Nom complet *</label>
                  <input
                    type="text"
                    className="form-control"
                    value={newUser.name}
                    onChange={(e) => setNewUser({...newUser, name: e.target.value})}
                    placeholder="Prénom Nom"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Email *</label>
                  <input
                    type="email"
                    className="form-control"
                    value={newUser.email}
                    onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                    placeholder="email@jetunisie.com"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Téléphone</label>
                  <input
                    type="tel"
                    className="form-control"
                    value={newUser.phone}
                    onChange={(e) => setNewUser({...newUser, phone: e.target.value})}
                    placeholder="+216 XX XXX XXX"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Rôle *</label>
                  <select
                    className="form-control"
                    value={newUser.role}
                    onChange={(e) => setNewUser({...newUser, role: e.target.value})}
                    required
                  >
                    <option value="OC">OC (Organisateur)</option>
                    <option value="CDM">CDM (Chef de Mission)</option>
                    <option value="Bureau exécutif">Bureau exécutif</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Position (optionnel)</label>
                  <select
                    className="form-control"
                    value={newUser.position}
                    onChange={(e) => setNewUser({...newUser, position: e.target.value})}
                  >
                    <option value="">Aucune position</option>
                    {positionOptions.map(pos => (
                      <option key={pos} value={pos}>{pos}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div style={{display: 'flex', gap: '10px', marginTop: '15px', justifyContent: 'flex-end'}}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddForm(false)}>
                  Annuler
                </button>
                <button type="submit" className="btn btn-success">
                  ✅ Ajouter l'utilisateur
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Nom</th>
              <th>Email</th>
              <th>Téléphone</th>
              <th>Rôle</th>
              <th>Position</th>
              <th>Tâches</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user.id}>
                <td>#{user.id}</td>
                <td>
                  {editingUser === user.id ? (
                    <input
                      type="text"
                      className="form-control"
                      style={{minWidth: '150px'}}
                      value={editForm.name}
                      onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                    />
                  ) : (
                    <strong>{user.name}</strong>
                  )}
                </td>
                <td>
                  {editingUser === user.id ? (
                    <input
                      type="email"
                      className="form-control"
                      style={{minWidth: '200px'}}
                      value={editForm.email}
                      onChange={(e) => setEditForm({...editForm, email: e.target.value})}
                    />
                  ) : (
                    <>📧 {user.email}</>
                  )}
                </td>
                <td>
                  {editingUser === user.id ? (
                    <input
                      type="tel"
                      className="form-control"
                      style={{minWidth: '120px'}}
                      value={editForm.phone}
                      onChange={(e) => setEditForm({...editForm, phone: e.target.value})}
                    />
                  ) : (
                    user.phone || '-'
                  )}
                </td>
                <td>
                  {editingUser === user.id ? (
                    <select
                      className="form-control"
                      value={editForm.role}
                      onChange={(e) => setEditForm({...editForm, role: e.target.value})}
                    >
                      <option value="OC">OC</option>
                      <option value="CDM">CDM</option>
                      <option value="Bureau exécutif">Bureau exécutif</option>
                    </select>
                  ) : (
                    <span className={`badge badge-${user.role.toLowerCase()}`}>
                      {user.role}
                    </span>
                  )}
                </td>
                <td>
                  {editingUser === user.id ? (
                    <select
                      className="form-control"
                      style={{minWidth: '150px'}}
                      value={editForm.position}
                      onChange={(e) => setEditForm({...editForm, position: e.target.value})}
                    >
                      <option value="">Aucune position</option>
                      {positionOptions.map(pos => (
                        <option key={pos} value={pos}>{pos}</option>
                      ))}
                    </select>
                  ) : (
                    user.position ? (
                      <span style={{
                        backgroundColor: '#fff3cd',
                        padding: '4px 8px',
                        borderRadius: '4px',
                        fontSize: '13px',
                        fontWeight: '500'
                      }}>
                        👑 {user.position}
                      </span>
                    ) : (
                      '-'
                    )
                  )}
                </td>
                <td>{tasks.filter(t => t.assignedToId === user.id).length}</td>
                <td>
                  <div style={{display: 'flex', gap: '5px', flexWrap: 'wrap'}}>
                    {editingUser === user.id ? (
                      <>
                        <button 
                          className="btn btn-sm btn-success"
                          onClick={() => handleEditUser(user.id)}
                        >
                          ✅ Sauver
                        </button>
                        <button 
                          className="btn btn-sm btn-secondary"
                          onClick={() => setEditingUser(null)}
                        >
                          ❌ Annuler
                        </button>
                      </>
                    ) : (
                      <>
                        <button 
                          className="btn btn-sm btn-primary"
                          onClick={() => startEdit(user)}
                        >
                          ✏️ Modifier
                        </button>
                        <button 
                          className="btn btn-sm btn-danger"
                          onClick={() => handleDeleteUser(user.id)}
                        >
                          🗑️
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="admin-card" style={{marginTop: '20px'}}>
        <h4>👑 Membres avec Positions de Leadership</h4>
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '15px', marginTop: '15px'}}>
          {users.filter(u => u.position).length > 0 ? (
            users.filter(u => u.position).map(user => (
              <div key={user.id} style={{
                padding: '15px',
                backgroundColor: '#fff3cd',
                borderRadius: '8px',
                border: '2px solid #ffc107'
              }}>
                <div style={{fontWeight: 'bold', marginBottom: '5px'}}>👑 {user.position}</div>
                <div style={{fontSize: '14px'}}>{user.name}</div>
                <div style={{fontSize: '12px', color: '#666', marginTop: '5px'}}>
                  <span className={`badge badge-${user.role.toLowerCase()}`} style={{fontSize: '11px'}}>
                    {user.role}
                  </span>
                </div>
              </div>
            ))
          ) : (
            <p style={{color: '#666', gridColumn: '1 / -1'}}>Aucune position de leadership définie</p>
          )}
        </div>
      </div>

      <div className="admin-card" style={{marginTop: '20px'}}>
        <h4>📊 Gestion par Catégorie de Rôle</h4>
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px', marginTop: '20px'}}>
          {/* OCs */}
          <div style={{
            padding: '20px',
            backgroundColor: '#fff8e1',
            borderRadius: '8px',
            border: '2px solid #ffc107'
          }}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px'}}>
              <h5 style={{margin: 0, color: '#f57c00'}}>
                <span className="badge badge-oc" style={{fontSize: '14px', marginRight: '8px'}}>OC</span>
                Organisateurs
              </h5>
              <div style={{fontSize: '24px', fontWeight: 'bold', color: '#f57c00'}}>
                {users.filter(u => u.role === 'OC').length}
              </div>
            </div>
            <div style={{maxHeight: '300px', overflowY: 'auto'}}>
              {users.filter(u => u.role === 'OC').map(user => (
                <div key={user.id} style={{
                  padding: '10px',
                  backgroundColor: 'white',
                  borderRadius: '6px',
                  marginBottom: '8px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                }}>
                  <div style={{flex: 1}}>
                    <div style={{fontWeight: 'bold', fontSize: '14px'}}>{user.name}</div>
                    <div style={{fontSize: '12px', color: '#666'}}>{user.email}</div>
                    {user.position && <div style={{fontSize: '11px', color: '#f57c00', marginTop: '3px'}}>👑 {user.position}</div>}
                  </div>
                  <div style={{display: 'flex', gap: '5px', alignItems: 'center'}}>
                    <span style={{fontSize: '12px', color: '#666'}}>
                      {tasks.filter(t => t.assignedToId === user.id).length} tâche(s)
                    </span>
                    <button 
                      className="btn btn-sm btn-danger"
                      onClick={() => handleDeleteUser(user.id)}
                      style={{padding: '2px 6px', fontSize: '12px'}}
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* CDMs */}
          <div style={{
            padding: '20px',
            backgroundColor: '#f3e5f5',
            borderRadius: '8px',
            border: '2px solid #9c27b0'
          }}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px'}}>
              <h5 style={{margin: 0, color: '#7b1fa2'}}>
                <span className="badge badge-cdm" style={{fontSize: '14px', marginRight: '8px'}}>CDM</span>
                Chefs de Mission
              </h5>
              <div style={{fontSize: '24px', fontWeight: 'bold', color: '#7b1fa2'}}>
                {users.filter(u => u.role === 'CDM').length}
              </div>
            </div>
            <div style={{maxHeight: '300px', overflowY: 'auto'}}>
              {users.filter(u => u.role === 'CDM').map(user => (
                <div key={user.id} style={{
                  padding: '10px',
                  backgroundColor: 'white',
                  borderRadius: '6px',
                  marginBottom: '8px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                }}>
                  <div style={{flex: 1}}>
                    <div style={{fontWeight: 'bold', fontSize: '14px'}}>{user.name}</div>
                    <div style={{fontSize: '12px', color: '#666'}}>{user.email}</div>
                    {user.position && <div style={{fontSize: '11px', color: '#7b1fa2', marginTop: '3px'}}>👑 {user.position}</div>}
                  </div>
                  <div style={{display: 'flex', gap: '5px', alignItems: 'center'}}>
                    <span style={{fontSize: '12px', color: '#666'}}>
                      {tasks.filter(t => t.assignedToId === user.id).length} tâche(s)
                    </span>
                    <button 
                      className="btn btn-sm btn-danger"
                      onClick={() => handleDeleteUser(user.id)}
                      style={{padding: '2px 6px', fontSize: '12px'}}
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bureau Exécutif */}
          <div style={{
            padding: '20px',
            backgroundColor: '#fff9e6',
            borderRadius: '8px',
            border: '2px solid #D4AF37'
          }}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px'}}>
              <h5 style={{margin: 0, color: '#8B7500'}}>
                <span className="badge badge-bureau-exécutif" style={{fontSize: '14px', marginRight: '8px'}}>Bureau exécutif</span>
                Leadership
              </h5>
              <div style={{fontSize: '24px', fontWeight: 'bold', color: '#D4AF37'}}>
                {users.filter(u => u.role === 'Bureau exécutif').length}
              </div>
            </div>
            <div style={{maxHeight: '300px', overflowY: 'auto'}}>
              {users.filter(u => u.role === 'Bureau exécutif').map(user => (
                <div key={user.id} style={{
                  padding: '10px',
                  backgroundColor: 'white',
                  borderRadius: '6px',
                  marginBottom: '8px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                }}>
                  <div style={{flex: 1}}>
                    <div style={{fontWeight: 'bold', fontSize: '14px'}}>{user.name}</div>
                    <div style={{fontSize: '12px', color: '#666'}}>{user.email}</div>
                    {user.position && <div style={{fontSize: '11px', color: '#D4AF37', marginTop: '3px'}}>👑 {user.position}</div>}
                  </div>
                  <div style={{display: 'flex', gap: '5px', alignItems: 'center'}}>
                    <span style={{fontSize: '12px', color: '#666'}}>
                      {tasks.filter(t => t.assignedToId === user.id).length} tâche(s)
                    </span>
                    <button 
                      className="btn btn-sm btn-danger"
                      onClick={() => handleDeleteUser(user.id)}
                      style={{padding: '2px 6px', fontSize: '12px'}}
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TasksManagement({ tasks, users, locations, transitions, onRefresh, showAlert }) {
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [filterDate, setFilterDate] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  const handleEdit = (task) => {
    setEditingTaskId(task.id);
    setEditForm({
      title: task.title,
      description: task.description || '',
      date: task.date,
      time: task.time,
      duration: task.duration || 60,
      locationId: task.locationId || '',
      assignedToId: task.assignedToId || '',
      transitionId: task.transitionId || '',
      status: task.status
    });
  };

  const handleSaveEdit = async (id) => {
    try {
      await axios.put(`${API_URL}/tasks/${id}`, editForm);
      showAlert('✅ Tâche mise à jour', 'success');
      setEditingTaskId(null);
      onRefresh();
    } catch (error) {
      showAlert('❌ Erreur lors de la mise à jour', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer cette tâche ?')) return;
    try {
      await axios.delete(`${API_URL}/tasks/${id}`);
      showAlert('✅ Tâche supprimée', 'success');
      onRefresh();
    } catch (error) {
      showAlert('❌ Erreur lors de la suppression', 'error');
    }
  };

  const getFilteredTasks = () => {
    return tasks.filter(task => {
      if (filterDate && task.date !== filterDate) return false;
      if (filterStatus && task.status !== filterStatus) return false;
      return true;
    });
  };

  const filteredTasks = getFilteredTasks();

  return (
    <div className="admin-card">
      <h3>📋 Gestion des Tâches</h3>
      <p>Modifier les détails des tâches et réassigner les titulaires</p>

      <div style={{display: 'flex', gap: '15px', marginTop: '20px', marginBottom: '20px', flexWrap: 'wrap'}}>
        <div className="form-group" style={{flex: 1, minWidth: '200px', margin: 0}}>
          <label className="form-label">Filtrer par date</label>
          <select 
            className="form-control"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
          >
            <option value="">Toutes les dates</option>
            {[...new Set(tasks.map(t => t.date))].sort().map(date => (
              <option key={date} value={date}>
                {new Date(date + 'T00:00:00').toLocaleDateString('fr-FR')}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group" style={{flex: 1, minWidth: '200px', margin: 0}}>
          <label className="form-label">Filtrer par statut</label>
          <select 
            className="form-control"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="">Tous les statuts</option>
            <option value="pending">En attente</option>
            <option value="in_progress">En cours</option>
            <option value="completed">Terminé</option>
            <option value="cancelled">Annulé</option>
          </select>
        </div>
      </div>

      <div style={{marginBottom: '15px', padding: '10px', backgroundColor: '#e3f2fd', borderRadius: '4px'}}>
        <strong>📊 {filteredTasks.length}</strong> tâche(s) affichée(s)
      </div>

      {filteredTasks.length === 0 ? (
        <div className="empty-state" style={{marginTop: '30px'}}>
          <div className="empty-state-icon">📋</div>
          <h3>Aucune tâche</h3>
          <p>Ajustez vos filtres ou ajoutez de nouvelles tâches</p>
        </div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Titre</th>
                <th>Description</th>
                <th>Date</th>
                <th>Heure</th>
                <th>Durée</th>
                <th>Emplacement</th>
                <th>Titulaire</th>
                <th>Rôle</th>
                <th>Transition</th>
                <th>Statut</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTasks.map(task => (
                <tr key={task.id}>
                  <td>
                    {editingTaskId === task.id ? (
                      <input
                        type="text"
                        className="form-control"
                        value={editForm.title}
                        onChange={(e) => setEditForm({...editForm, title: e.target.value})}
                        style={{minWidth: '150px'}}
                      />
                    ) : (
                      <strong>{task.title}</strong>
                    )}
                  </td>
                  <td>
                    {editingTaskId === task.id ? (
                      <textarea
                        className="form-control"
                        value={editForm.description}
                        onChange={(e) => setEditForm({...editForm, description: e.target.value})}
                        style={{minWidth: '200px', minHeight: '60px'}}
                      />
                    ) : (
                      <div style={{maxWidth: '250px', fontSize: '13px'}}>
                        {task.description || '-'}
                      </div>
                    )}
                  </td>
                  <td>
                    {editingTaskId === task.id ? (
                      <input
                        type="date"
                        className="form-control"
                        value={editForm.date}
                        onChange={(e) => setEditForm({...editForm, date: e.target.value})}
                      />
                    ) : (
                      new Date(task.date + 'T00:00:00').toLocaleDateString('fr-FR')
                    )}
                  </td>
                  <td>
                    {editingTaskId === task.id ? (
                      <input
                        type="time"
                        className="form-control"
                        value={editForm.time}
                        onChange={(e) => setEditForm({...editForm, time: e.target.value})}
                      />
                    ) : (
                      task.time
                    )}
                  </td>
                  <td>
                    {editingTaskId === task.id ? (
                      <input
                        type="number"
                        className="form-control"
                        value={editForm.duration}
                        onChange={(e) => setEditForm({...editForm, duration: parseInt(e.target.value)})}
                        style={{width: '80px'}}
                      />
                    ) : (
                      `${task.duration || 60} min`
                    )}
                  </td>
                  <td>
                    {editingTaskId === task.id ? (
                      <select
                        className="form-control"
                        value={editForm.locationId}
                        onChange={(e) => setEditForm({...editForm, locationId: parseInt(e.target.value)})}
                        style={{minWidth: '150px'}}
                      >
                        <option value="">Non assigné</option>
                        {locations.map(loc => (
                          <option key={loc.id} value={loc.id}>{loc.name}</option>
                        ))}
                      </select>
                    ) : (
                      <span>📍 {task.location?.name || '-'}</span>
                    )}
                  </td>
                  <td>
                    {editingTaskId === task.id ? (
                      <select
                        className="form-control"
                        value={editForm.assignedToId}
                        onChange={(e) => setEditForm({...editForm, assignedToId: parseInt(e.target.value)})}
                        style={{minWidth: '180px'}}
                      >
                        <option value="">Non assigné</option>
                        <optgroup label="Bureau exécutif">
                          {users.filter(u => u.role === 'Bureau exécutif').map(user => (
                            <option key={user.id} value={user.id}>
                              {user.name} {user.position ? `(${user.position})` : ''}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label="OCs">
                          {users.filter(u => u.role === 'OC').map(user => (
                            <option key={user.id} value={user.id}>
                              {user.name} {user.position ? `(${user.position})` : ''}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label="CDMs">
                          {users.filter(u => u.role === 'CDM').map(user => (
                            <option key={user.id} value={user.id}>
                              {user.name} {user.position ? `(${user.position})` : ''}
                            </option>
                          ))}
                        </optgroup>
                      </select>
                    ) : (
                      <div>
                        👤 {task.assignedTo?.name || '-'}
                        {task.assignedTo?.position && (
                          <div style={{fontSize: '11px', color: '#666'}}>
                            {task.assignedTo.position}
                          </div>
                        )}
                      </div>
                    )}
                  </td>
                  <td>
                    {task.assignedTo ? (
                      <span className={`badge badge-${task.assignedTo.role.toLowerCase().replace(' ', '-')}`}>
                        {task.assignedTo.role}
                      </span>
                    ) : (
                      <span style={{color: '#999'}}>-</span>
                    )}
                  </td>
                  <td>
                    {editingTaskId === task.id ? (
                      <select
                        className="form-control"
                        value={editForm.transitionId}
                        onChange={(e) => setEditForm({...editForm, transitionId: e.target.value ? parseInt(e.target.value) : null})}
                        style={{minWidth: '180px'}}
                      >
                        <option value="">Aucune transition</option>
                        {transitions && transitions.map(transition => (
                          <option key={transition.id} value={transition.id}>
                            {transition.title} - {transition.time} ({transition.duration}min)
                          </option>
                        ))}
                      </select>
                    ) : (
                      <div style={{fontSize: '12px'}}>
                        {task.transition ? (
                          <>
                            🔄 <strong>{task.transition.title}</strong>
                            <div style={{color: '#666'}}>
                              {task.transition.time} ({task.transition.duration}min)
                            </div>
                          </>
                        ) : (
                          <span style={{color: '#999'}}>-</span>
                        )}
                      </div>
                    )}
                  </td>
                  <td>
                    {editingTaskId === task.id ? (
                      <select
                        className="form-control"
                        value={editForm.status}
                        onChange={(e) => setEditForm({...editForm, status: e.target.value})}
                      >
                        <option value="pending">En attente</option>
                        <option value="in_progress">En cours</option>
                        <option value="completed">Terminé</option>
                        <option value="cancelled">Annulé</option>
                      </select>
                    ) : (
                      <span className={`badge badge-${task.status.replace('_', '-')}`}>
                        {task.status === 'pending' ? 'En attente' :
                         task.status === 'in_progress' ? 'En cours' :
                         task.status === 'completed' ? 'Terminé' : 'Annulé'}
                      </span>
                    )}
                  </td>
                  <td>
                    {editingTaskId === task.id ? (
                      <div style={{display: 'flex', gap: '5px'}}>
                        <button 
                          className="btn btn-sm btn-success"
                          onClick={() => handleSaveEdit(task.id)}
                          title="Enregistrer"
                        >
                          ✅
                        </button>
                        <button 
                          className="btn btn-sm btn-secondary"
                          onClick={() => setEditingTaskId(null)}
                          title="Annuler"
                        >
                          ❌
                        </button>
                      </div>
                    ) : (
                      <div style={{display: 'flex', gap: '5px'}}>
                        <button 
                          className="btn btn-sm btn-primary"
                          onClick={() => handleEdit(task)}
                          title="Modifier"
                        >
                          ✏️
                        </button>
                        <button 
                          className="btn btn-sm btn-danger"
                          onClick={() => handleDelete(task.id)}
                          title="Supprimer"
                        >
                          🗑️
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function ProgramManagement({ locations, onRefresh, showAlert }) {
  const [programs, setPrograms] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [newProgram, setNewProgram] = useState({
    title: '',
    description: '',
    date: '2026-02-07',
    startTime: '09:00',
    endTime: '10:00',
    locationId: '',
    order: 0,
    color: '#7D1F29'
  });

  useEffect(() => {
    loadPrograms();
  }, []);

  const loadPrograms = async () => {
    try {
      const response = await axios.get(`${API_URL}/programs`);
      setPrograms(response.data);
    } catch (error) {
      showAlert('Erreur lors du chargement du programme', 'error');
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newProgram.title || !newProgram.date || !newProgram.startTime || !newProgram.endTime || !newProgram.locationId) {
      showAlert('❌ Veuillez remplir tous les champs obligatoires', 'error');
      return;
    }
    try {
      await axios.post(`${API_URL}/programs`, newProgram);
      showAlert('✅ Partie du programme créée avec succès', 'success');
      setNewProgram({
        title: '',
        description: '',
        date: '2026-02-07',
        startTime: '09:00',
        endTime: '10:00',
        locationId: '',
        order: 0,
        color: '#7D1F29'
      });
      loadPrograms();
      onRefresh();
    } catch (error) {
      showAlert('❌ ' + (error.response?.data?.message || 'Erreur lors de la création'), 'error');
    }
  };

  const handleEdit = (program) => {
    setEditingId(program.id);
    setEditForm({
      title: program.title,
      description: program.description || '',
      date: program.date,
      startTime: program.startTime,
      endTime: program.endTime,
      locationId: program.locationId,
      order: program.order,
      color: program.color || '#7D1F29'
    });
  };

  const handleSaveEdit = async (id) => {
    try {
      await axios.put(`${API_URL}/programs/${id}`, editForm);
      showAlert('✅ Programme mis à jour', 'success');
      setEditingId(null);
      loadPrograms();
      onRefresh();
    } catch (error) {
      showAlert('❌ Erreur lors de la mise à jour', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('⚠️ Supprimer cette partie du programme ? Les tâches associées ne seront pas supprimées mais n\'auront plus de programme lié.')) return;
    try {
      await axios.delete(`${API_URL}/programs/${id}`);
      showAlert('✅ Partie du programme supprimée', 'success');
      loadPrograms();
      onRefresh();
    } catch (error) {
      showAlert('❌ Erreur lors de la suppression', 'error');
    }
  };

  const groupByDate = () => {
    const grouped = {};
    programs.forEach(prog => {
      if (!grouped[prog.date]) {
        grouped[prog.date] = [];
      }
      grouped[prog.date].push(prog);
    });
    return grouped;
  };

  const programsByDate = groupByDate();

  return (
    <div className="admin-section">
      <div className="admin-card">
        <h3>📅 Gestion du Programme de l'Événement</h3>
        <p>Définissez les différentes parties de l'événement (cérémonies, ateliers, etc.) avec leurs horaires et emplacements</p>

        <form onSubmit={handleCreate} style={{marginTop: '20px', padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '8px'}}>
          <h4>➕ Nouvelle Partie du Programme</h4>
          <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '15px', marginTop: '15px'}}>
            <div className="form-group">
              <label className="form-label">Titre *</label>
              <input
                className="form-control"
                value={newProgram.title}
                onChange={(e) => setNewProgram({...newProgram, title: e.target.value})}
                placeholder="Ex: Cérémonie d'ouverture"
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Date *</label>
              <select
                className="form-control"
                value={newProgram.date}
                onChange={(e) => setNewProgram({...newProgram, date: e.target.value})}
                required
              >
                <option value="2026-02-07">7 février 2026 (Jour 1)</option>
                <option value="2026-02-08">8 février 2026 (Jour 2)</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Heure de début *</label>
              <input
                type="time"
                className="form-control"
                value={newProgram.startTime}
                onChange={(e) => setNewProgram({...newProgram, startTime: e.target.value})}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Heure de fin *</label>
              <input
                type="time"
                className="form-control"
                value={newProgram.endTime}
                onChange={(e) => setNewProgram({...newProgram, endTime: e.target.value})}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Emplacement *</label>
              <select
                className="form-control"
                value={newProgram.locationId}
                onChange={(e) => setNewProgram({...newProgram, locationId: e.target.value})}
                required
              >
                <option value="">Sélectionner un emplacement</option>
                {locations.map(loc => (
                  <option key={loc.id} value={loc.id}>{loc.name}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Ordre d'affichage</label>
              <input
                type="number"
                className="form-control"
                value={newProgram.order}
                onChange={(e) => setNewProgram({...newProgram, order: e.target.value})}
                placeholder="0"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Couleur</label>
              <input
                type="color"
                className="form-control"
                value={newProgram.color}
                onChange={(e) => setNewProgram({...newProgram, color: e.target.value})}
              />
            </div>
          </div>
          <div className="form-group" style={{marginTop: '15px'}}>
            <label className="form-label">Description</label>
            <textarea
              className="form-control"
              value={newProgram.description}
              onChange={(e) => setNewProgram({...newProgram, description: e.target.value})}
              placeholder="Description de cette partie du programme"
              rows="3"
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{marginTop: '15px'}}>
            ➕ Ajouter au programme
          </button>
        </form>

        <div style={{marginTop: '30px'}}>
          <h4>📋 Programme Complet</h4>
          {Object.keys(programsByDate).length === 0 ? (
            <p style={{textAlign: 'center', padding: '40px', color: '#666'}}>
              Aucune partie du programme n'a encore été créée.
            </p>
          ) : (
            Object.keys(programsByDate).sort().map(date => (
              <div key={date} style={{marginTop: '20px'}}>
                <h5 style={{padding: '10px 15px', backgroundColor: '#7D1F29', color: 'white', borderRadius: '8px'}}>
                  📅 {new Date(date + 'T00:00:00').toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </h5>
                {programsByDate[date].sort((a, b) => {
                  const timeCompare = a.startTime.localeCompare(b.startTime);
                  if (timeCompare !== 0) return timeCompare;
                  return a.order - b.order;
                }).map(program => (
                  <div
                    key={program.id}
                    style={{
                      backgroundColor: 'white',
                      padding: '20px',
                      marginTop: '15px',
                      borderLeft: `5px solid ${program.color || '#7D1F29'}`,
                      borderRadius: '8px',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                    }}
                  >
                    {editingId === program.id ? (
                      <div>
                        <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px'}}>
                          <input
                            className="form-control"
                            value={editForm.title}
                            onChange={(e) => setEditForm({...editForm, title: e.target.value})}
                            placeholder="Titre"
                          />
                          <select
                            className="form-control"
                            value={editForm.date}
                            onChange={(e) => setEditForm({...editForm, date: e.target.value})}
                          >
                            <option value="2026-02-07">7 février 2026</option>
                            <option value="2026-02-08">8 février 2026</option>
                          </select>
                          <input
                            type="time"
                            className="form-control"
                            value={editForm.startTime}
                            onChange={(e) => setEditForm({...editForm, startTime: e.target.value})}
                          />
                          <input
                            type="time"
                            className="form-control"
                            value={editForm.endTime}
                            onChange={(e) => setEditForm({...editForm, endTime: e.target.value})}
                          />
                          <select
                            className="form-control"
                            value={editForm.locationId}
                            onChange={(e) => setEditForm({...editForm, locationId: e.target.value})}
                          >
                            {locations.map(loc => (
                              <option key={loc.id} value={loc.id}>{loc.name}</option>
                            ))}
                          </select>
                          <input
                            type="number"
                            className="form-control"
                            value={editForm.order}
                            onChange={(e) => setEditForm({...editForm, order: e.target.value})}
                            placeholder="Ordre"
                          />
                          <input
                            type="color"
                            className="form-control"
                            value={editForm.color}
                            onChange={(e) => setEditForm({...editForm, color: e.target.value})}
                          />
                        </div>
                        <textarea
                          className="form-control"
                          value={editForm.description}
                          onChange={(e) => setEditForm({...editForm, description: e.target.value})}
                          placeholder="Description"
                          rows="2"
                          style={{marginTop: '10px'}}
                        />
                        <div style={{display: 'flex', gap: '10px', marginTop: '10px'}}>
                          <button className="btn btn-success" onClick={() => handleSaveEdit(program.id)}>💾 Enregistrer</button>
                          <button className="btn btn-secondary" onClick={() => setEditingId(null)}>❌ Annuler</button>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start'}}>
                          <div style={{flex: 1}}>
                            <div style={{fontSize: '20px', fontWeight: 'bold', color: program.color || '#7D1F29', marginBottom: '10px'}}>
                              {program.title}
                            </div>
                            <div style={{color: '#555', fontSize: '15px', marginBottom: '10px'}}>
                              <div><strong>🕐 Horaire:</strong> {program.startTime} - {program.endTime}</div>
                              <div><strong>📍 Emplacement:</strong> {program.location?.name}</div>
                            </div>
                            {program.description && (
                              <div style={{color: '#666', fontSize: '14px', marginTop: '10px', padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '4px'}}>
                                📝 {program.description}
                              </div>
                            )}
                          </div>
                          <div style={{display: 'flex', gap: '10px'}}>
                            <button className="btn btn-sm btn-info" onClick={() => handleEdit(program)}>✏️ Modifier</button>
                            <button className="btn btn-sm btn-danger" onClick={() => handleDelete(program.id)}>🗑️</button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function AdminPanel({ tasks, transitions, users, locations, onRefresh, showAlert }) {
  const [activeAdminTab, setActiveAdminTab] = useState('assignments');
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [filterRole, setFilterRole] = useState('');

  const handleAssignTask = async (taskId, userId) => {
    try {
      const task = tasks.find(t => t.id === taskId);
      await axios.put(`${API_URL}/tasks/${taskId}`, {
        ...task,
        assignedToId: parseInt(userId)
      });
      showAlert('✅ Tâche assignée avec succès', 'success');
      onRefresh();
      setEditingTaskId(null);
    } catch (error) {
      showAlert('❌ Erreur lors de l\'assignation', 'error');
    }
  };

  const handleBulkAssign = async () => {
    if (!selectedUserId) {
      showAlert('❌ Veuillez sélectionner un titulaire', 'error');
      return;
    }
    
    const filteredTasks = getFilteredTasks();
    
    if (!window.confirm(`Assigner ${filteredTasks.length} tâche(s) à ${users.find(u => u.id === parseInt(selectedUserId))?.name} ?`)) {
      return;
    }

    let successCount = 0;
    for (const task of filteredTasks) {
      try {
        await axios.put(`${API_URL}/tasks/${task.id}`, {
          ...task,
          assignedToId: parseInt(selectedUserId)
        });
        successCount++;
      } catch (error) {
        console.error(`Erreur pour tâche ${task.id}:`, error);
      }
    }
    
    showAlert(`✅ ${successCount}/${filteredTasks.length} tâches assignées`, 'success');
    onRefresh();
  };

  const getFilteredTasks = () => {
    return tasks.filter(task => {
      const matchDate = !filterDate || task.date === filterDate;
      const matchRole = !filterRole || task.assignedTo?.role === filterRole;
      return matchDate && matchRole;
    });
  };

  const groupTasksByDate = () => {
    const grouped = {};
    tasks.forEach(task => {
      if (!grouped[task.date]) {
        grouped[task.date] = [];
      }
      grouped[task.date].push(task);
    });
    return grouped;
  };

  const handleBackup = async () => {
    try {
      const response = await axios.post(`${API_URL}/admin/backup`);
      showAlert(response.data.message, 'success');
    } catch (error) {
      showAlert('❌ Erreur lors de la sauvegarde', 'error');
    }
  };

  const handleExportJSON = async () => {
    try {
      const response = await axios.get(`${API_URL}/admin/export/json`);
      const dataStr = JSON.stringify(response.data, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `jobs2026_export_${new Date().toISOString().split('T')[0]}.json`;
      link.click();
      URL.revokeObjectURL(url);
      showAlert('✅ Export JSON réussi', 'success');
    } catch (error) {
      showAlert('❌ Erreur lors de l\'export JSON', 'error');
    }
  };

  const handleExportCSV = async () => {
    try {
      const response = await axios.get(`${API_URL}/admin/export/csv`, { responseType: 'blob' });
      const url = URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.href = url;
      link.download = `jobs2026_export_${new Date().toISOString().split('T')[0]}.csv`;
      link.click();
      URL.revokeObjectURL(url);
      showAlert('✅ Export CSV réussi', 'success');
    } catch (error) {
      showAlert('❌ Erreur lors de l\'export CSV', 'error');
    }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm('⚠️ Supprimer ce titulaire ? Toutes les tâches associées seront également supprimées.')) return;
    try {
      await axios.delete(`${API_URL}/users/${id}`);
      showAlert('✅ Titulaire supprimé', 'success');
      onRefresh();
    } catch (error) {
      showAlert('❌ ' + (error.response?.data?.message || 'Erreur lors de la suppression'), 'error');
    }
  };

  const handleDeleteLocation = async (id) => {
    if (!window.confirm('⚠️ Supprimer cet emplacement ? Toutes les tâches associées seront également supprimées.')) return;
    try {
      await axios.delete(`${API_URL}/locations/${id}`);
      showAlert('✅ Emplacement supprimé', 'success');
      onRefresh();
    } catch (error) {
      showAlert('❌ ' + (error.response?.data?.message || 'Erreur lors de la suppression'), 'error');
    }
  };

  const handleResetDatabase = async () => {
    if (!window.confirm('⚠️⚠️ ATTENTION ⚠️⚠️\n\nCette action supprimera TOUTES les données de la base de données :\n- Toutes les tâches\n- Tous les titulaires\n- Tous les emplacements\n\nCette action est IRRÉVERSIBLE.\n\nContinuer ?')) return;
    if (!window.confirm('Êtes-vous absolument certain ? Toutes les données seront perdues !')) return;
    
    try {
      await axios.post(`${API_URL}/admin/reset`);
      showAlert('✅ Base de données réinitialisée', 'success');
      onRefresh();
    } catch (error) {
      showAlert('❌ Erreur lors de la réinitialisation', 'error');
    }
  };

  return (
    <div className="admin-panel">
      <div className="admin-header">
        <h2>🔐 Panneau d'Administration</h2>
        <p style={{color: '#666', marginTop: '10px'}}>
          Gestion complète de la base de données JOBS 2026
        </p>
      </div>

      <div className="tabs" style={{marginTop: '20px'}}>
        <button 
          className={`tab ${activeAdminTab === 'assignments' ? 'active' : ''}`}
          onClick={() => setActiveAdminTab('assignments')}
        >
          🎯 Affectations ({tasks.length})
        </button>
        <button 
          className={`tab ${activeAdminTab === 'program' ? 'active' : ''}`}
          onClick={() => setActiveAdminTab('program')}
        >
          📅 Programme de l'événement
        </button>
        <button 
          className={`tab ${activeAdminTab === 'transitions' ? 'active' : ''}`}
          onClick={() => setActiveAdminTab('transitions')}
        >
          🔄 Transitions ({transitions.length})
        </button>
        <button 
          className={`tab ${activeAdminTab === 'database' ? 'active' : ''}`}
          onClick={() => setActiveAdminTab('database')}
        >
          💾 Base de données
        </button>
        <button 
          className={`tab ${activeAdminTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveAdminTab('users')}
        >
          👥 Titulaires ({users.length})
        </button>
        <button 
          className={`tab ${activeAdminTab === 'tasks' ? 'active' : ''}`}
          onClick={() => setActiveAdminTab('tasks')}
        >
          📋 Tâches ({tasks.length})
        </button>
        <button 
          className={`tab ${activeAdminTab === 'locations' ? 'active' : ''}`}
          onClick={() => setActiveAdminTab('locations')}
        >
          📍 Emplacements ({locations.length})
        </button>
      </div>

      {activeAdminTab === 'assignments' && (
        <div className="admin-section">
          <div className="admin-card">
            <h3>🎯 Gestion des Affectations</h3>
            <p>Assignez les tâches aux OCs et CDMs pour les deux journées</p>
            
            <div style={{display: 'flex', gap: '15px', marginTop: '20px', marginBottom: '20px', flexWrap: 'wrap'}}>
              <div className="form-group" style={{flex: 1, minWidth: '200px', margin: 0}}>
                <label className="form-label">Filtrer par date</label>
                <select 
                  className="form-control"
                  value={filterDate}
                  onChange={(e) => setFilterDate(e.target.value)}
                >
                  <option value="">Toutes les dates</option>
                  <option value="2026-02-07">7 février 2026 (Jour 1)</option>
                  <option value="2026-02-08">8 février 2026 (Jour 2)</option>
                </select>
              </div>
              
              <div className="form-group" style={{flex: 1, minWidth: '200px', margin: 0}}>
                <label className="form-label">Filtrer par rôle actuel</label>
                <select 
                  className="form-control"
                  value={filterRole}
                  onChange={(e) => setFilterRole(e.target.value)}
                >
                  <option value="">Tous les rôles</option>
                  <option value="OC">OCs seulement</option>
                  <option value="CDM">CDMs seulement</option>
                  <option value="Bureau exécutif">Bureau exécutif seulement</option>
                </select>
              </div>
            </div>

            <div className="admin-card" style={{backgroundColor: '#f8f9fa', padding: '15px', marginBottom: '20px'}}>
              <h4 style={{marginBottom: '15px'}}>📦 Affectation en masse</h4>
              <div style={{display: 'flex', gap: '10px', alignItems: 'flex-end'}}>
                <div className="form-group" style={{flex: 1, margin: 0}}>
                  <label className="form-label">Assigner toutes les tâches filtrées à :</label>
                  <select 
                    className="form-control"
                    value={selectedUserId}
                    onChange={(e) => setSelectedUserId(e.target.value)}
                  >
                    <option value="">Sélectionner un titulaire...</option>
                    <optgroup label="OCs">
                      {users.filter(u => u.role === 'OC').map(user => (
                        <option key={user.id} value={user.id}>
                          {user.name} {user.position ? `(${user.position})` : ''}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="CDMs">
                      {users.filter(u => u.role === 'CDM').map(user => (
                        <option key={user.id} value={user.id}>
                          {user.name} {user.position ? `(${user.position})` : ''}
                        </option>
                      ))}
                    </optgroup>
                  </select>
                </div>
                <button 
                  className="btn btn-success"
                  onClick={handleBulkAssign}
                  disabled={!selectedUserId}
                  style={{marginBottom: 0}}
                >
                  🎯 Assigner ({getFilteredTasks().length} tâche(s))
                </button>
              </div>
            </div>
          </div>

          <div className="table-container" style={{marginTop: '20px'}}>
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Tâche</th>
                  <th>Heure</th>
                  <th>Emplacement</th>
                  <th>Titulaire Actuel</th>
                  <th>Rôle</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {getFilteredTasks().sort((a, b) => {
                  const dateCompare = a.date.localeCompare(b.date);
                  if (dateCompare !== 0) return dateCompare;
                  return a.time.localeCompare(b.time);
                }).map(task => (
                  <tr key={task.id}>
                    <td>
                      <strong>{new Date(task.date).toLocaleDateString('fr-FR')}</strong>
                    </td>
                    <td>
                      <strong>{task.title}</strong>
                      {task.description && (
                        <div style={{fontSize: '12px', color: '#666', marginTop: '5px'}}>
                          {task.description.substring(0, 100)}{task.description.length > 100 ? '...' : ''}
                        </div>
                      )}
                    </td>
                    <td>{task.time}</td>
                    <td>📍 {task.location?.name}</td>
                    <td>
                      {editingTaskId === task.id ? (
                        <select 
                          className="form-control"
                          defaultValue={task.assignedToId}
                          onChange={(e) => handleAssignTask(task.id, e.target.value)}
                          autoFocus
                        >
                          <optgroup label="OCs">
                            {users.filter(u => u.role === 'OC').map(user => (
                              <option key={user.id} value={user.id}>
                                {user.name} {user.position ? `(${user.position})` : ''}
                              </option>
                            ))}
                          </optgroup>
                          <optgroup label="CDMs">
                            {users.filter(u => u.role === 'CDM').map(user => (
                              <option key={user.id} value={user.id}>
                                {user.name} {user.position ? `(${user.position})` : ''}
                              </option>
                            ))}
                          </optgroup>
                        </select>
                      ) : (
                        <span>
                          👤 {task.assignedTo?.name}
                          {task.assignedTo?.position && (
                            <div style={{fontSize: '11px', color: '#666'}}>
                              {task.assignedTo.position}
                            </div>
                          )}
                        </span>
                      )}
                    </td>
                    <td>
                      <span className={`badge badge-${task.assignedTo?.role.toLowerCase()}`}>
                        {task.assignedTo?.role}
                      </span>
                    </td>
                    <td>
                      {editingTaskId === task.id ? (
                        <button 
                          className="btn btn-sm btn-secondary"
                          onClick={() => setEditingTaskId(null)}
                        >
                          ✖️ Annuler
                        </button>
                      ) : (
                        <button 
                          className="btn btn-sm btn-primary"
                          onClick={() => setEditingTaskId(task.id)}
                        >
                          ✏️ Modifier
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="admin-card" style={{marginTop: '20px'}}>
            <h4>📊 Résumé des affectations</h4>
            <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '15px', marginTop: '15px'}}>
              {users.filter(u => tasks.filter(t => t.assignedToId === u.id).length > 0).map(user => (
                <div key={user.id} style={{padding: '15px', backgroundColor: '#f8f9fa', borderRadius: '8px', border: '1px solid #dee2e6'}}>
                  <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px'}}>
                    <strong>{user.name}</strong>
                    <span className={`badge badge-${user.role.toLowerCase()}`}>
                      {user.role}
                    </span>
                  </div>
                  {user.position && (
                    <div style={{fontSize: '12px', color: '#666', marginBottom: '8px'}}>
                      {user.position}
                    </div>
                  )}
                  <div style={{fontSize: '14px', color: '#666'}}>
                    📋 {tasks.filter(t => t.assignedToId === user.id).length} tâche(s) assignée(s)
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeAdminTab === 'program' && (
        <ProgramManagement locations={locations} onRefresh={onRefresh} showAlert={showAlert} />
      )}

      {activeAdminTab === 'transitions' && (
        <TransitionsManagement transitions={transitions} users={users} locations={locations} tasks={tasks} onRefresh={onRefresh} showAlert={showAlert} />
      )}

      {activeAdminTab === 'database' && (
        <div className="admin-section">
          <div className="admin-card">
            <h3>💾 Sauvegarde et Export</h3>
            <p>Créer une sauvegarde statique de la base de données</p>
            <div style={{display: 'flex', gap: '10px', marginTop: '15px', flexWrap: 'wrap'}}>
              <button className="btn btn-success" onClick={handleBackup}>
                💾 Créer Sauvegarde SQLite
              </button>
              <button className="btn btn-info" onClick={handleExportJSON}>
                📄 Exporter JSON
              </button>
              <button className="btn btn-info" onClick={handleExportCSV}>
                📊 Exporter CSV
              </button>
            </div>
          </div>

          <div className="admin-card" style={{marginTop: '20px'}}>
            <h3>📊 Statistiques Détaillées</h3>
            <div className="stats-detail">
              <div className="stat-row">
                <span>📋 Total Tâches:</span>
                <strong>{tasks.length}</strong>
              </div>
              <div className="stat-row">
                <span>⏳ Tâches en attente:</span>
                <strong>{tasks.filter(t => t.status === 'pending').length}</strong>
              </div>
              <div className="stat-row">
                <span>🔄 Tâches en cours:</span>
                <strong>{tasks.filter(t => t.status === 'in_progress').length}</strong>
              </div>
              <div className="stat-row">
                <span>✅ Tâches terminées:</span>
                <strong>{tasks.filter(t => t.status === 'completed').length}</strong>
              </div>
              <div className="stat-row">
                <span>👥 Total Titulaires:</span>
                <strong>{users.length}</strong>
              </div>
              <div className="stat-row">
                <span>🔴 OCs:</span>
                <strong>{users.filter(u => u.role === 'OC').length}</strong>
              </div>
              <div className="stat-row">
                <span>🔵 CDMs:</span>
                <strong>{users.filter(u => u.role === 'CDM').length}</strong>
              </div>
              <div className="stat-row">
                <span>📍 Total Emplacements:</span>
                <strong>{locations.length}</strong>
              </div>
            </div>
          </div>

          <div className="admin-card danger" style={{marginTop: '20px'}}>
            <h3>⚠️ Zone Dangereuse</h3>
            <p>Actions irréversibles - Utilisez avec précaution</p>
            <button className="btn btn-danger" onClick={handleResetDatabase} style={{marginTop: '15px'}}>
              🗑️ Réinitialiser Toute la Base de Données
            </button>
          </div>
        </div>
      )}

      {activeAdminTab === 'users' && (
        <div className="admin-section">
          <UsersManagement users={users} tasks={tasks} onRefresh={onRefresh} showAlert={showAlert} />
        </div>
      )}

      {activeAdminTab === 'tasks' && (
        <div className="admin-section">
          <TasksManagement tasks={tasks} users={users} locations={locations} transitions={transitions} onRefresh={onRefresh} showAlert={showAlert} />
        </div>
      )}

      {activeAdminTab === 'locations' && (
        <div className="admin-section">
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nom</th>
                  <th>Adresse</th>
                  <th>Description</th>
                  <th>Photo</th>
                  <th>Tâches</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {locations.map(location => (
                  <tr key={location.id}>
                    <td>#{location.id}</td>
                    <td><strong>{location.name}</strong></td>
                    <td>{location.address || '-'}</td>
                    <td>{location.description || '-'}</td>
                    <td>{location.photo ? '📷' : '-'}</td>
                    <td>{tasks.filter(t => t.locationId === location.id).length}</td>
                    <td>
                      <button 
                        className="btn btn-sm btn-danger" 
                        onClick={() => handleDeleteLocation(location.id)}
                      >
                        🗑️ Supprimer
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
