import React from 'react';
import { usePrescription } from '../context/PrescriptionContext';
import DeviceFrame from '../components/DeviceFrame';
import DictateScreen from '../screens/DictateScreen';
import ListeningScreen from '../screens/ListeningScreen';
import ConfirmScreen from '../screens/ConfirmScreen';
import PatientCopyScreen from '../screens/PatientCopyScreen';
import HistoryScreen from '../screens/HistoryScreen';

export default function MobileAppView() {
  const { currentScreen, navigateTo } = usePrescription();

  const renderActiveScreen = () => {
    switch (currentScreen) {
      case 'dictate':
        return <DictateScreen />;
      case 'listening':
        return <ListeningScreen />;
      case 'confirm':
        return <ConfirmScreen />;
      case 'patient-copy':
        return <PatientCopyScreen />;
      case 'history':
        return <HistoryScreen />;
      default:
        return <DictateScreen />;
    }
  };

  return (
    <DeviceFrame
      activeScreenId={currentScreen}
      onScreenSelect={(screenId) => navigateTo(screenId)}
    >
      {renderActiveScreen()}
    </DeviceFrame>
  );
}
