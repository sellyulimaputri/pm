import React, { useState } from 'react';
import {
  IonContent, IonHeader, IonPage, IonTitle, IonToolbar,
  IonBadge, IonIcon
} from '@ionic/react';
import { notificationsOutline, alertCircleOutline, flashOutline } from 'ionicons/icons';
import { InAppNotification } from '../types';

const Notifications: React.FC = () => {
  const [notifications] = useState<InAppNotification[]>([
    {
      id: '1',
      title: 'Task Baru Di-assign',
      message: 'Admin menugaskan Anda pada task: Setup Authentication API.',
      type: 'new_task',
      read: false,
      created_at: '2026-07-29T08:00:00Z'
    },
    {
      id: '2',
      title: 'Peringatan Deadline H-1',
      message: 'Task "Desain Wireframe UI" mendekati deadline besok!',
      type: 'deadline_warning',
      read: true,
      created_at: '2026-07-28T14:30:00Z'
    }
  ]);

  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <IonToolbar color="primary">
          <IonTitle>Notifikasi In-App</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">
        {notifications.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <IonIcon icon={notificationsOutline} style={{ fontSize: '48px' }} />
            <p className="mt-2 text-sm">Belum ada notifikasi baru.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map((notif) => (
              <div
                key={notif.id}
                className={`p-4 rounded-2xl border transition-all ${
                  notif.type === 'deadline_warning'
                    ? 'bg-amber-50/50 border-amber-200'
                    : 'bg-white border-gray-100 shadow-sm'
                }`}
              >
                <div className="flex justify-between items-start mb-1">
                  <div className="flex items-center gap-2">
                    <IonIcon
                      icon={notif.type === 'deadline_warning' ? alertCircleOutline : flashOutline}
                      className={notif.type === 'deadline_warning' ? 'text-amber-600' : 'text-indigo-600'}
                    />
                    <h4 className="font-bold text-gray-800 text-sm">{notif.title}</h4>
                  </div>
                  {!notif.read && <IonBadge color="danger">BARU</IonBadge>}
                </div>

                <p className="text-xs text-gray-600 ml-6 mb-2">{notif.message}</p>
                <span className="text-[10px] text-gray-400 ml-6">
                  {new Date(notif.created_at).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </IonContent>
    </IonPage>
  );
};

export default Notifications;