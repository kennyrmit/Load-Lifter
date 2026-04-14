import { useRouter } from "expo-router";
import { useState } from "react";
import { Image, Text, TextInput, TouchableOpacity, View } from "react-native";
import { styles } from "../styles/index.styles";

interface User {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = () => {
    setError("");

    if (!email || !password) {
      setError("Please fill in all fields");
      return;
    }

    try {
      const usersJson = localStorage.getItem("users");
      const users: User[] = usersJson ? JSON.parse(usersJson) : [];

      const user = users.find(
        (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
      );

      if (user) {
        localStorage.setItem("currentUser", JSON.stringify(user));
        router.replace("/");
      } else {
        setError("Invalid email or password");
      }
    } catch (e) {
      setError("An error occurred. Please try again.");
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.cornerlogo}>
        <Image
          source={require("../assets/images/Load Lifter colour_full.png")}
          style={styles.miniLogo}
        />
        <Text style={{ fontSize: 40, fontWeight: "bold", paddingRight: 5 }}> Log In</Text>
      </View>

      <View style={styles.spacerSmall} />

      <View style={styles.center}>
        <View>
          <View style={styles.inputRow}>
            <Text style={styles.inputLabel}>Email address</Text>
            <TextInput
              placeholder="Enter email address"
              placeholderTextColor="#999"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              style={styles.inputCompact}
            />
          </View>
          <View style={styles.inputRow}>
            <Text style={styles.inputLabel}>Password</Text>
            <TextInput
              placeholder="Enter password"
              placeholderTextColor="#999"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              style={styles.inputCompact}
            />
          </View>

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <View style={styles.buttonWrapper}>
            <TouchableOpacity activeOpacity={0.9} style={styles.primaryButton} onPress={handleLogin}>
              <Text style={styles.primaryButtonText}>Log In</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.footer}>
          <Text>Forgot your username or password?</Text>
          <Text>Tap here to reset.</Text>
        </View>
      </View>

      <View style={styles.spacerLarge2} />

      <Text style={styles.footerText}>T&Cs associated with signing up.</Text>
    </View>
  );
}
