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
    <ScrollView style={styles.root} contentContainerStyle={styles.container}>
      <Text style={styles.title}>Admin Dashboard</Text>
      <Text style={styles.section}>Order Management</Text>
      <Text style={styles.muted}>View orders and update status from NEW to DELIVERED.</Text>

      <Text style={styles.section}>Pricing & Services</Text>
      <TextInput style={styles.input} placeholder="Service name" value={newService} onChangeText={setNewService} />
      <TextInput style={styles.input} placeholder="Unit KG or PIECE" value={unit} onChangeText={setUnit} />
      <TextInput style={styles.input} placeholder="Price" value={price} onChangeText={setPrice} keyboardType="number-pad" />
      <TouchableOpacity style={styles.button}><Text style={styles.buttonText}>Add service</Text></TouchableOpacity>

      <Text style={styles.section}>Payment Numbers</Text>
      <TextInput style={styles.input} placeholder="JazzCash number" value={jazz} onChangeText={setJazz} />
      <TextInput style={styles.input} placeholder="Easypaisa number" value={easy} onChangeText={setEasy} />

      <Text style={styles.section}>Google Integrations</Text>
      <Text style={styles.muted}>Connect orders sheet, users sheet, and rider drive folder IDs.</Text>
      <TouchableOpacity style={styles.button}><Text style={styles.buttonText}>Save Integrations</Text></TouchableOpacity>

      <Text style={styles.section}>Rider Controls</Text>
      <Text style={styles.muted}>Approve, reject, or block rider accounts for violations.</Text>
    </ScrollView>
  );
}

function RiderScreen() {
  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.container}>
      <Text style={styles.title}>Rider Panel</Text>
      <Text style={styles.section}>Open Pickup and Delivery Requests</Text>
      <Text style={styles.muted}>Accept jobs similar to rider marketplaces. In-app calling protects phone numbers.</Text>

      <Text style={styles.section}>Rider Registration</Text>
      {[
        "National ID front photo",
        "National ID back photo",
        "Selfie without sunglasses or mask",
        "Bike front photo",
        "Bike back photo",
        "Bike number plate",
        "CV upload photo or PDF"
      ].map((doc) => (
        <View key={doc} style={styles.card}><Text>{doc}</Text></View>
      ))}
      <Text style={styles.muted}>Documents are sent to admin connected Google Drive automatically.</Text>
      <Text style={styles.section}>Rider Terms</Text>
      <Text style={styles.muted}>
        Rider must handle clothing with full care. Damage is unacceptable and can trigger fines, account blocking, or legal action.
      </Text>
    </ScrollView>
  );
}

function TermsScreen() {
  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.container}>
      <Text style={styles.title}>Terms of Service</Text>
      <Text style={styles.terms}>{terms}</Text>
    </ScrollView>
  );
}

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoggedIn(false), 60 * 60 * 1000);
    return () => clearTimeout(timer);
  }, [isLoggedIn]);

  if (!isLoggedIn) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>laundry flow</Text>
        <Text style={styles.muted}>Session ended after one hour. Please login again.</Text>
        <TouchableOpacity style={styles.button} onPress={() => setIsLoggedIn(true)}>
          <Text style={styles.buttonText}>Login Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerStyle: { backgroundColor: "#e8f4ff" }, contentStyle: { backgroundColor: "#ffffff" } }}>
        <Stack.Screen name="Home">
          {(props) => <HomeScreen {...props} onLogout={() => setIsLoggedIn(false)} />}
        </Stack.Screen>
        <Stack.Screen name="Tracking" component={TrackingScreen} />
        <Stack.Screen name="Admin" component={AdminScreen} options={{ presentation: "modal" }} />
        <Stack.Screen name="Rider" component={RiderScreen} />
        <Stack.Screen name="Terms" component={TermsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  root: { backgroundColor: "#ffffff" },
  container: { padding: 16, gap: 12 },
  title: { fontSize: 28, fontWeight: "800", color: "#0a5ea8" },
  subtitle: { fontSize: 16, color: "#286ea7" },
  section: { fontSize: 20, fontWeight: "700", color: "#0a5ea8", marginTop: 8 },
  card: { backgroundColor: "#e8f4ff", padding: 14, borderRadius: 14, gap: 6 },
  serviceName: { fontSize: 17, fontWeight: "700", color: "#084a84" },
  input: { borderWidth: 1, borderColor: "#95c5ee", borderRadius: 12, padding: 12, fontSize: 16 },
  button: { backgroundColor: "#1695ff", borderRadius: 14, padding: 16, alignItems: "center" },
  buttonText: { color: "white", fontSize: 17, fontWeight: "700" },
  muted: { color: "#24537a", fontSize: 15 },
  note: { color: "#0c4f85", fontSize: 14, backgroundColor: "#dff0ff", padding: 10, borderRadius: 10 },
  total: { color: "#053c68", fontSize: 18, fontWeight: "800" },
  checkboxRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  checkboxText: { flex: 1, color: "#073b66" },
  linkBtn: { padding: 8 },
  linkText: { color: "#0075d6", fontWeight: "700" },
  footer: { marginTop: 20, color: "#5d7d99", textAlign: "center" },
  progressRow: { flexDirection: "row", alignItems: "center", gap: 10, marginVertical: 8 },
  dot: { width: 14, height: 14, borderRadius: 7, backgroundColor: "#9fcff6" },
  dotDone: { backgroundColor: "#1695ff" },
  row: { flexDirection: "row", gap: 8 },
  tab: { backgroundColor: "#e8f4ff", padding: 8, borderRadius: 8 },
  pinInfo: { color: "#0a5ea8", fontWeight: "600" },
  terms: { color: "#1d425f", lineHeight: 21 }
});
