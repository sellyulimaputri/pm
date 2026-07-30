import React, { useState } from 'react';
import {
  IonContent, IonPage, IonInput, IonButton, IonCard,
  IonCardContent, IonToast, IonSpinner, IonIcon
} from '@ionic/react';
import { flashOutline } from 'ionicons/icons';
import { Preferences } from '@capacitor/preferences';
import api from '../api/axios';
import { useHistory } from 'react-router-dom';

const Login: React.FC = () => {
  const history = useHistory();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setToastMsg('Email dan Password wajib diisi.');
      return;
    }

    try {
      setLoading(true);
      const res = await api.post('/auth/login', { email, password });
      
      const { token, user } = res.data;

      await Preferences.set({ key: 'token', value: token });
      await Preferences.set({ key: 'user', value: JSON.stringify(user) });

      history.replace('/app/tasks');
    } catch (err: any) {
      console.error('=== DEBUG AXIOS ERROR ===', err);

      // Ambil detail status code & pesan error asli
      if (err.response) {
        // Server merespons dengan status code luar range 2xx (misal 400, 401, 422, 500)
        const status = err.response.status;
        const msg = err.response.data?.message || JSON.stringify(err.response.data);
        setToastMsg(`[HTTP ${status}] ${msg}`);
      } else if (err.request) {
        // Request terkirim tapi TIDAK ADA respon sama sekali (Network/CORS/IP Error)
        setToastMsg(`[NETWORK ERROR] Tidak bisa terhubung ke server/IP API.`);
      } else {
        // Error setup request
        setToastMsg(`[ERROR] ${err.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <IonPage>
      <IonContent className="ion-padding" style={{ '--background': '#f8fafc' }}>
        <div className="flex flex-col justify-center items-center min-h-screen px-4">
          <div className="text-center mb-6">
            <div className="inline-flex p-3 bg-indigo-600 text-white rounded-2xl mb-3 shadow-lg">
              <IonIcon icon={flashOutline} style={{ fontSize: '36px' }} />
            </div>
            <h1 className="text-2xl font-bold text-gray-800">ProjectPulse Mobile</h1>
            <p className="text-sm text-gray-500">Portal Member & Developer</p>
          </div>

          <IonCard className="w-full max-w-sm rounded-2xl shadow-sm border border-gray-100 m-0">
            <IonCardContent className="space-y-4 p-5">
              <form onSubmit={handleLogin}>
                <div className="mb-4">
                  <label className="text-xs font-semibold text-gray-600 uppercase block mb-1">Email</label>
                  <IonInput
                    type="email"
                    value={email}
                    onIonInput={(e) => setEmail(e.detail.value!)}
                    placeholder="member@bilcode.com"
                    className="border rounded-xl px-3 py-1 text-sm bg-gray-50"
                  />
                </div>

                <div className="mb-6">
                  <label className="text-xs font-semibold text-gray-600 uppercase block mb-1">Password</label>
                  <IonInput
                    type="password"
                    value={password}
                    onIonInput={(e) => setPassword(e.detail.value!)}
                    placeholder="••••••••"
                    className="border rounded-xl px-3 py-1 text-sm bg-gray-50"
                  />
                </div>

                <IonButton expand="block" type="submit" disabled={loading} shape="round" color="primary">
                  {loading ? <IonSpinner name="crescent" /> : 'Masuk ke Akun'}
                </IonButton>
              </form>
            </IonCardContent>
          </IonCard>
        </div>

        <IonToast
          isOpen={!!toastMsg}
          message={toastMsg}
          duration={3000}
          onDidDismiss={() => setToastMsg('')}
          color="danger"
        />
      </IonContent>
    </IonPage>
  );
};

export default Login;