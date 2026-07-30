import React from 'react';
import { Redirect, Route } from 'react-router-dom';
import {
  IonApp, IonIcon, IonLabel, IonRouterOutlet,
  IonTabBar, IonTabButton, IonTabs, setupIonicReact
} from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { checkboxOutline, notificationsOutline } from 'ionicons/icons';

import Login from './pages/Login';
import TaskList from './pages/TaskList';
import TaskDetail from './pages/TaskDetail';
import Notifications from './pages/Notifications';

setupIonicReact();

const App: React.FC = () => (
  <IonApp>
    <IonReactRouter>
      <IonRouterOutlet>
        <Route exact path="/login" component={Login} />
        <Route exact path="/">
          <Redirect to="/login" />
        </Route>

        <Route path="/app">
          <IonTabs>
            <IonRouterOutlet>
              <Route exact path="/app/tasks" component={TaskList} />
              <Route exact path="/app/tasks/:id" component={TaskDetail} />
              <Route exact path="/app/notifications" component={Notifications} />
            </IonRouterOutlet>

            <IonTabBar slot="bottom">
              <IonTabButton tab="tasks" href="/app/tasks">
                <IonIcon icon={checkboxOutline} />
                <IonLabel>Task Saya</IonLabel>
              </IonTabButton>

              <IonTabButton tab="notifications" href="/app/notifications">
                <IonIcon icon={notificationsOutline} />
                <IonLabel>Notifikasii</IonLabel>
              </IonTabButton>
            </IonTabBar>
          </IonTabs>
        </Route>
      </IonRouterOutlet>
    </IonReactRouter>
  </IonApp>
);

export default App;