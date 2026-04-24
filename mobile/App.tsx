import React, { useEffect, useMemo, useState } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import {
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  StyleSheet,
  Switch
} from "react-native";

const Stack = createNativeStackNavigator();

const baseServices = [
  { id: "1", name: "Wash & Fold", unit: "KG", price: 150 },
  { id: "2", name: "Dry Cleaning", unit: "PIECE", price: 250 },
  { id: "3", name: "Premium Steam Press", unit: "PIECE", price: 120 }
];

const terms = `Terms and Conditions: Laundry Flow\nLast Updated: April 2026\n\n1. Service Description\nLaundry Flow provides laundry pickup, processing, and delivery in Lahore.\n\n2. Scheduling & Timelines\nMinimum processing: 24 to 48 hours. Sunday is closed.\n\n3. Pickup & Condition Audit\nPickers take intake photos. Pre-existing damage is customer risk. Workshop audit pauses order for consent.\n\n4. Liability & Reimbursement\nLiability cap is 5 times service charge per item.\n\n5. Payment & Delivery\nCOD due at delivery. Non-payment suspends account.\n\n6. Customer Conduct\nFraudulent behavior can lead to blacklisting.\n\n7. Privacy & Data\nName, phone, email, and location used only for service fulfillment.`;

function HomeScreen({ navigation, onLogout }: any) {
  const [services, setServices] = useState(baseServices);
  const [address, setAddress] = useState("");
  const [pickupTime, setPickupTime] = useState("");
  const [deliveryTime, setDeliveryTime] = useState("");
  const [agree, setAgree] = useState(false);
  const [qtyById, setQtyById] = useState<Record<string, string>>({});
  const [locationMode, setLocationMode] = useState<"manual" | "maps">("manual");

  const subtotal = useMemo(
    () =>
      services.reduce((sum, s) => {
        const q = Number(qtyById[s.id] || 0);
        return sum + q * s.price;
      }, 0),
    [qtyById, services]
  );
  const codFee = subtotal * 0.1;
  const total = subtotal + codFee;

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.container}>
      <Text style={styles.title}>laundry flow</Text>
      <Text style={styles.subtitle}>Modern laundry pickup and delivery</Text>

      <Text style={styles.section}>Service Menu</Text>
      {services.map((s) => (
        <View key={s.id} style={styles.card}>
          <Text style={styles.serviceName}>{s.name}</Text>
          <Text style={styles.muted}>Price {s.price} per {s.unit.toLowerCase()}</Text>
          <TextInput
            style={styles.input}
            keyboardType="number-pad"
            placeholder={`Enter ${s.unit.toLowerCase()} count`}
            value={qtyById[s.id] || ""}
            onChangeText={(text) => setQtyById((prev) => ({ ...prev, [s.id]: text }))}
          />
        </View>
      ))}

      <Text style={styles.section}>Order Flow</Text>
      <TextInput style={styles.input} placeholder="Address" value={address} onChangeText={setAddress} />
      <View style={styles.row}>
        <TouchableOpacity style={styles.tab} onPress={() => setLocationMode("maps")}>
          <Text>Use Google Maps live location</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.tab} onPress={() => setLocationMode("manual")}>
          <Text>Manual selection</Text>
        </TouchableOpacity>
      </View>
      <Text style={styles.muted}>Location mode: {locationMode}</Text>
      <TextInput style={styles.input} placeholder="Pickup Time" value={pickupTime} onChangeText={setPickupTime} />
      <TextInput style={styles.input} placeholder="Delivery Time" value={deliveryTime} onChangeText={setDeliveryTime} />
      <Text style={styles.note}>
        Note: We are closed on Sundays. Orders picked up Saturday will be delivered Monday.
      </Text>

      <Text style={styles.section}>Payment</Text>
      <Text style={styles.muted}>Default method: Cash on Delivery</Text>
      <Text style={styles.muted}>JazzCash and Easypaisa available in checkout.</Text>
      <Text style={styles.muted}>Subtotal {subtotal}</Text>
      <Text style={styles.muted}>COD fee (10 per 100) {codFee}</Text>
      <Text style={styles.total}>Total {total}</Text>

      <View style={styles.checkboxRow}>
        <Switch value={agree} onValueChange={setAgree} />
        <Text style={styles.checkboxText}>
          I agree to the Terms & Conditions and acknowledge the 5x liability cap.
        </Text>
      </View>

      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate("Tracking")}
        disabled={!agree}
      >
        <Text style={styles.buttonText}>Place Order</Text>
      </TouchableOpacity>

      <Text style={styles.pinInfo}>Ask the picker this code before handing them the clothes at the door.</Text>

      <TouchableOpacity style={styles.linkBtn} onPress={() => navigation.navigate("Terms")}> 
        <Text style={styles.linkText}>Terms of Service</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.linkBtn} onPress={() => navigation.navigate("Admin")}> 
        <Text style={styles.linkText}>Hidden Admin Entry</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.linkBtn} onPress={() => navigation.navigate("Rider")}> 
        <Text style={styles.linkText}>Rider Panel</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.button} onPress={onLogout}>
        <Text style={styles.buttonText}>Logout</Text>
      </TouchableOpacity>

      <Text style={styles.footer}>All right received by Muhammad Natiq Khan</Text>
    </ScrollView>
  );
}

function TrackingScreen() {
  const steps = ["Picked Up", "Washing", "Ready", "Out for Delivery"];
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Order Tracking</Text>
      {steps.map((step, i) => (
        <View key={step} style={styles.progressRow}>
          <View style={[styles.dot, i < 2 ? styles.dotDone : undefined]} />
          <Text style={styles.muted}>{step}</Text>
        </View>
      ))}
      <Text style={styles.muted}>Quality check window: 2 to 3 hours after pickup.</Text>
    </View>
  );
}

function AdminScreen() {
  const [pin, setPin] = useState("");
  const [ok, setOk] = useState(false);
  const [newService, setNewService] = useState("");
  const [unit, setUnit] = useState("KG");
  const [price, setPrice] = useState("");
  const [jazz, setJazz] = useState("");
  const [easy, setEasy] = useState("");

  if (!ok) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Admin Access</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter 4 digit passcode"
          value={pin}
          onChangeText={setPin}
          keyboardType="number-pad"
          secureTextEntry
          maxLength={4}
        />
        <TouchableOpacity style={styles.button} onPress={() => setOk(pin.length === 4)}>
          <Text style={styles.buttonText}>Unlock</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Admin Panel</Text>
      <Text style={styles.section}>Add Service</Text>
      <TextInput style={styles.input} placeholder="Service Name" value={newService} onChangeText={setNewService} />
      <TextInput style={styles.input} placeholder="Unit (KG/PIECE)" value={unit} onChangeText={setUnit} />
      <TextInput style={styles.input} placeholder="Price" value={price} onChangeText={setPrice} keyboardType="decimal-pad" />
      <TouchableOpacity style={styles.button}>
        <Text style={styles.buttonText}>Add Service</Text>
      </TouchableOpacity>

      <Text style={styles.section}>Payment Numbers</Text>
      <TextInput style={styles.input} placeholder="JazzCash" value={jazz} onChangeText={setJazz} />
      <TextInput style={styles.input} placeholder="Easypaisa" value={easy} onChangeText={setEasy} />
      <TouchableOpacity style={styles.button}>
        <Text style={styles.buttonText}>Save Payment Numbers</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function TermsScreen() {
  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Terms of Service</Text>
      <Text style={styles.termsText}>{terms}</Text>
    </ScrollView>
  );
}

function RiderScreen() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [vehicle, setVehicle] = useState("");

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Rider Onboarding</Text>
      <Text style={styles.section}>Register as Picker</Text>
      <TextInput style={styles.input} placeholder="Full Name" value={name} onChangeText={setName} />
      <TextInput style={styles.input} placeholder="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
      <TextInput style={styles.input} placeholder="Vehicle Type" value={vehicle} onChangeText={setVehicle} />
      <TouchableOpacity style={styles.button}>
        <Text style={styles.buttonText}>Register</Text>
      </TouchableOpacity>
      <Text style={styles.termsText}>By registering, you agree to handle items with care and follow damage accountability guidelines.</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#f5f5f5" },
  container: { padding: 16 },
  title: { fontSize: 28, fontWeight: "bold", marginBottom: 8, color: "#333" },
  subtitle: { fontSize: 14, color: "#666", marginBottom: 20 },
  section: { fontSize: 16, fontWeight: "600", marginTop: 16, marginBottom: 8, color: "#333" },
  card: { backgroundColor: "#fff", padding: 12, marginBottom: 12, borderRadius: 8, borderColor: "#ddd", borderWidth: 1 },
  serviceName: { fontSize: 14, fontWeight: "600", color: "#333" },
  muted: { fontSize: 12, color: "#999", marginVertical: 4 },
  input: { backgroundColor: "#fff", borderColor: "#ddd", borderWidth: 1, borderRadius: 6, padding: 10, marginBottom: 10, fontSize: 14 },
  button: { backgroundColor: "#007AFF", borderRadius: 6, padding: 12, alignItems: "center", marginBottom: 10 },
  buttonText: { color: "#fff", fontWeight: "600", fontSize: 14 },
  row: { flexDirection: "row", gap: 8, marginBottom: 10 },
  tab: { flex: 1, backgroundColor: "#e8f4f8", padding: 10, borderRadius: 6, alignItems: "center" },
  note: { fontSize: 12, color: "#f59e0b", backgroundColor: "#fffaed", padding: 8, borderRadius: 4, marginBottom: 12 },
  total: { fontSize: 16, fontWeight: "bold", color: "#333", marginVertical: 8 },
  checkboxRow: { flexDirection: "row", alignItems: "center", marginBottom: 12, gap: 8 },
  checkboxText: { flex: 1, fontSize: 12, color: "#666", lineHeight: 18 },
  pinInfo: { fontSize: 12, color: "#059669", backgroundColor: "#ecfdf5", padding: 8, borderRadius: 4, marginBottom: 12 },
  linkBtn: { paddingVertical: 10, marginBottom: 8 },
  linkText: { color: "#0066cc", fontSize: 14, textDecorationLine: "underline" },
  footer: { fontSize: 10, color: "#999", textAlign: "center", marginTop: 20, marginBottom: 30 },
  termsText: { fontSize: 12, color: "#666", lineHeight: 20 },
  progressRow: { flexDirection: "row", alignItems: "center", marginBottom: 12, gap: 12 },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: "#ccc" },
  dotDone: { backgroundColor: "#10b981" }
});

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Tracking" component={TrackingScreen} />
        <Stack.Screen name="Admin" component={AdminScreen} />
        <Stack.Screen name="Terms" component={TermsScreen} />
        <Stack.Screen name="Rider" component={RiderScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}