import React, { useState, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  Modal,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  ScrollView,
} from 'react-native';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';
import {
  KeyboardAwareScrollView,
  useKeyboard,
  KeyboardController,
} from 'react-native-universal-keyboard-aware-scrollview';

export default function App() {
  const [activeScreen, setActiveScreen] = useState<'main' | 'modal' | 'hook'>(
    'main'
  );
  const [modalVisible, setModalVisible] = useState(false);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <ExpoStatusBar style="dark" />

      <View style={styles.header}>
        <Text style={styles.title}>Keyboard Aware Demo</Text>
        <Text style={styles.subtitle}>
          Test keyboard behavior in different scenarios
        </Text>
      </View>

      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={[
            styles.tabButton,
            activeScreen === 'main' && styles.tabButtonActive,
          ]}
          onPress={() => setActiveScreen('main')}
        >
          <Text
            style={[
              styles.tabText,
              activeScreen === 'main' && styles.tabTextActive,
            ]}
          >
            ScrollView
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.tabButton,
            activeScreen === 'hook' && styles.tabButtonActive,
          ]}
          onPress={() => setActiveScreen('hook')}
        >
          <Text
            style={[
              styles.tabText,
              activeScreen === 'hook' && styles.tabTextActive,
            ]}
          >
            Hook Demo
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.modalButton}
          onPress={() => setModalVisible(true)}
        >
          <Text style={styles.modalButtonText}>Open Modal</Text>
        </TouchableOpacity>
      </View>

      {activeScreen === 'main' && <MainFormScreen />}
      {activeScreen === 'hook' && <HookDemoScreen />}

      <Modal
        visible={modalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setModalVisible(false)}
      >
        <ModalFormScreen onClose={() => setModalVisible(false)} />
      </Modal>
    </SafeAreaView>
  );
}

/**
 * Main form screen using KeyboardAwareScrollView
 */
function MainFormScreen() {
  return (
    <KeyboardAwareScrollView
      style={styles.scrollView}
      contentContainerStyle={styles.scrollContent}
      extraScrollHeight={30}
      enableOnAndroid={true}
      enableOnIOS={true}
    >
      <Text style={styles.sectionTitle}>Registration Form</Text>
      <Text style={styles.sectionDescription}>
        Try focusing on different inputs and watch the scroll behavior
      </Text>

      <InputField label="First Name" placeholder="Enter your first name" />
      <InputField label="Last Name" placeholder="Enter your last name" />
      <InputField
        label="Email"
        placeholder="you@example.com"
        keyboardType="email-address"
      />
      <InputField label="Phone" placeholder="+1 234 567 8900" keyboardType="phone-pad" />

      <View style={styles.spacer} />

      <InputField label="Address Line 1" placeholder="Street address" />
      <InputField label="Address Line 2" placeholder="Apt, suite, etc." />
      <InputField label="City" placeholder="City" />
      <InputField label="State" placeholder="State/Province" />
      <InputField label="ZIP Code" placeholder="12345" keyboardType="number-pad" />

      <View style={styles.spacer} />

      <InputField
        label="About You"
        placeholder="Tell us about yourself..."
        multiline
        style={styles.multilineInput}
      />

      <TouchableOpacity style={styles.submitButton}>
        <Text style={styles.submitButtonText}>Submit Form</Text>
      </TouchableOpacity>
    </KeyboardAwareScrollView>
  );
}

/**
 * Modal form screen demonstrating keyboard in modal
 */
function ModalFormScreen({ onClose }: { onClose: () => void }) {
  return (
    <SafeAreaView style={styles.modalContainer}>
      <View style={styles.modalHeader}>
        <Text style={styles.modalTitle}>Modal Form</Text>
        <TouchableOpacity onPress={onClose}>
          <Text style={styles.closeButton}>Close</Text>
        </TouchableOpacity>
      </View>

      <KeyboardAwareScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        insideModal={true}
        extraScrollHeight={40}
      >
        <Text style={styles.sectionDescription}>
          This form is inside a modal. The keyboard should not overlap inputs!
        </Text>

        <InputField label="Username" placeholder="Choose a username" />
        <InputField
          label="Password"
          placeholder="Create a password"
          secureTextEntry
        />
        <InputField
          label="Confirm Password"
          placeholder="Confirm your password"
          secureTextEntry
        />

        <View style={styles.spacer} />

        <InputField
          label="Bio"
          placeholder="Write a short bio..."
          multiline
          style={styles.multilineInput}
        />

        <InputField
          label="Notes"
          placeholder="Any additional notes..."
          multiline
          style={styles.multilineInput}
        />

        <TouchableOpacity style={styles.submitButton}>
          <Text style={styles.submitButtonText}>Create Account</Text>
        </TouchableOpacity>
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
}

/**
 * Hook demo screen showing useKeyboard usage
 */
function HookDemoScreen() {
  const {
    keyboardHeight,
    isKeyboardVisible,
    dismissKeyboard,
    screenHeight,
    safeAreaBottom,
  } = useKeyboard({
    onKeyboardDidShow: (event) => {
      console.log('Keyboard shown:', event);
    },
    onKeyboardDidHide: (event) => {
      console.log('Keyboard hidden:', event);
    },
    onKeyboardHeightChange: (height) => {
      console.log('Keyboard height changed:', height);
    },
  });

  const handleGetHeight = async () => {
    const height = await KeyboardController.getHeight();
    console.log('Current keyboard height:', height);
  };

  return (
    <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
      <Text style={styles.sectionTitle}>useKeyboard Hook Demo</Text>
      
      <View style={styles.statsContainer}>
        <StatBox
          label="Keyboard Height"
          value={`${keyboardHeight.toFixed(0)}pt`}
        />
        <StatBox
          label="Is Visible"
          value={isKeyboardVisible ? 'Yes' : 'No'}
        />
        <StatBox
          label="Screen Height"
          value={`${screenHeight.toFixed(0)}pt`}
        />
        <StatBox
          label="Safe Area Bottom"
          value={`${safeAreaBottom.toFixed(0)}pt`}
        />
      </View>

      <Text style={styles.sectionSubtitle}>Focus an input to see keyboard info</Text>

      <InputField label="Test Input 1" placeholder="Focus me..." />
      <InputField label="Test Input 2" placeholder="Or focus me..." />

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.actionButton, styles.dismissButton]}
          onPress={dismissKeyboard}
        >
          <Text style={styles.actionButtonText}>Dismiss Keyboard</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, styles.checkButton]}
          onPress={handleGetHeight}
        >
          <Text style={styles.actionButtonText}>Log Height</Text>
        </TouchableOpacity>
      </View>

      {/* Keyboard spacer to demonstrate manual adjustment */}
      <View style={{ height: keyboardHeight }} />
    </ScrollView>
  );
}

/**
 * Reusable input field component
 */
function InputField({
  label,
  style,
  ...props
}: { label: string } & React.ComponentProps<typeof TextInput>) {
  return (
    <View style={styles.inputContainer}>
      <Text style={styles.inputLabel}>{label}</Text>
      <TextInput
        style={[styles.input, style]}
        placeholderTextColor="#999"
        {...props}
      />
    </View>
  );
}

/**
 * Stats display box
 */
function StatBox({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.statBox}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f7',
  },
  header: {
    padding: 20,
    paddingBottom: 10,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1a1a1a',
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  buttonRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 8,
  },
  tabButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#e8e8e8',
  },
  tabButtonActive: {
    backgroundColor: '#007AFF',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  tabTextActive: {
    color: '#fff',
  },
  modalButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#5856D6',
    marginLeft: 'auto',
  },
  modalButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#444',
    marginBottom: 16,
    marginTop: 16,
  },
  sectionDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
    lineHeight: 20,
  },
  inputContainer: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    color: '#1a1a1a',
  },
  multilineInput: {
    height: 100,
    textAlignVertical: 'top',
  },
  spacer: {
    height: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    marginBottom: 20,
  },
  submitButton: {
    backgroundColor: '#007AFF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 16,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  // Modal styles
  modalContainer: {
    flex: 1,
    backgroundColor: '#f5f5f7',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  closeButton: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '500',
  },
  // Hook demo styles
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 20,
  },
  statBox: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    minWidth: '47%',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#007AFF',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  actionButton: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  dismissButton: {
    backgroundColor: '#FF3B30',
  },
  checkButton: {
    backgroundColor: '#34C759',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});
