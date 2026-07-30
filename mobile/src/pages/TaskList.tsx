import React, { useState, useEffect } from 'react';
import {
  IonContent, IonHeader, IonPage, IonTitle, IonToolbar,
  IonSegment, IonSegmentButton, IonLabel, IonRefresher,
  IonRefresherContent, IonSpinner, IonBadge, IonIcon,
  IonButtons, IonButton, IonAlert // <--- Tambahkan IonButtons, IonButton, IonAlert
} from '@ionic/react';
import { checkmarkDoneCircleOutline, timeOutline, logOutOutline } from 'ionicons/icons'; // <--- Import logOutOutline
import { taskService } from '../services/task.service';
import { logoutUser } from '../api/axios'; // <--- Import logoutUser
import { Task, TaskStatus } from '../types';
import { useHistory } from 'react-router-dom';

const TaskList: React.FC = () => {
  const history = useHistory();
  const [selectedSegment, setSelectedSegment] = useState<string>('all');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [showLogoutAlert, setShowLogoutAlert] = useState<boolean>(false); // <--- State Alert Logout

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const data = await taskService.getMyTasks(selectedSegment === 'all' ? undefined : selectedSegment);
      setTasks(data);
    } catch (err) {
      console.error('Failed fetching tasks', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [selectedSegment]);

  const handleRefresh = async (e: CustomEvent) => {
    await fetchTasks();
    e.detail.complete();
  };

  const getStatusBadge = (status: TaskStatus) => {
    switch (status) {
      case 'todo': return <IonBadge color="medium">TODO</IonBadge>;
      case 'in_progress': return <IonBadge color="warning">IN PROGRESS</IonBadge>;
      case 'review': return <IonBadge color="tertiary">REVIEW</IonBadge>;
      case 'done': return <IonBadge color="success">DONE</IonBadge>;
    }
  };

  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <IonToolbar color="primary">
          <IonTitle>My Tasks</IonTitle>

          {/* Tombol Logout di Pojok Kanan Atas */}
          <IonButtons slot="end">
            <IonButton onClick={() => setShowLogoutAlert(true)}>
              <IonIcon slot="icon-only" icon={logOutOutline} />
            </IonButton>
          </IonButtons>
        </IonToolbar>

        <IonToolbar color="light">
          <IonSegment
            value={selectedSegment}
            onIonChange={(e) => setSelectedSegment(e.detail.value as string)}
            scrollable
          >
            <IonSegmentButton value="all"><IonLabel>Semua</IonLabel></IonSegmentButton>
            <IonSegmentButton value="todo"><IonLabel>Todo</IonLabel></IonSegmentButton>
            <IonSegmentButton value="in_progress"><IonLabel>Progress</IonLabel></IonSegmentButton>
            <IonSegmentButton value="review"><IonLabel>Review</IonLabel></IonSegmentButton>
            <IonSegmentButton value="done"><IonLabel>Done</IonLabel></IonSegmentButton>
          </IonSegment>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">
        <IonRefresher slot="fixed" onIonRefresh={handleRefresh}>
          <IonRefresherContent />
        </IonRefresher>

        {loading ? (
          <div className="flex justify-center items-center py-12">
            <IonSpinner name="crescent" color="primary" />
          </div>
        ) : tasks.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <IonIcon icon={checkmarkDoneCircleOutline} style={{ fontSize: '48px' }} />
            <p className="mt-2 text-sm font-medium">Tidak ada task dalam kategori ini.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {tasks.map((task) => (
              <div
                key={task.id}
                onClick={() => history.push(`/app/tasks/${task.id}`)}
                className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm active:bg-gray-50 transition-all"
              >
                <div className="flex justify-between items-start mb-2">
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded-md">
                    {task.category}
                  </span>
                  {getStatusBadge(task.status)}
                </div>

                <h3 className="font-semibold text-gray-800 text-base mb-1">{task.title}</h3>
                <p className="text-xs text-gray-500 line-clamp-2 mb-3">{task.description}</p>

                <div className="flex items-center justify-between text-xs text-gray-400 border-t pt-2 mt-2">
                  <div className="flex items-center gap-1">
                    <IonIcon icon={timeOutline} />
                    <span>Est: {task.estimated_hours} Jam</span>
                  </div>
                  <span className="font-medium text-gray-600">{task.project?.name || 'Proyek'}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pop-up Konfirmasi Logout */}
        <IonAlert
          isOpen={showLogoutAlert}
          onDidDismiss={() => setShowLogoutAlert(false)}
          header="Konfirmasi Logout"
          message="Apakah Anda yakin ingin keluar dari aplikasi?"
          buttons={[
            { text: 'Batal', role: 'cancel' },
            {
              text: 'Keluar',
              role: 'destructive',
              handler: () => {
                logoutUser();
              },
            },
          ]}
        />
      </IonContent>
    </IonPage>
  );
};

export default TaskList;