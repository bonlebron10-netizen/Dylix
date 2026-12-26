import { IonPage } from '@ionic/react';

import Launcher from '../dylix/Launcher';
import './Home.css';

/* The launcher itself lives in the folder src/dylix */
const Home: React.FC = () => (
  <IonPage>
    <Launcher />
  </IonPage>
);

export default Home;
