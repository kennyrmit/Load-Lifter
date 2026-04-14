import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, Image } from "react-native";
import { useRouter } from "expo-router";
import { styles } from "../styles/index.styles";

interface User {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

export default function SignUp() {
  const router = useRouter();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  const handleSignUp = () => {
    setError("");

    if (!firstName || !lastName || !email || !password || !confirmPassword) {
      setError("Please fill in all fields");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    try {
      const usersJson = localStorage.getItem("users");
      const users: User[] = usersJson ? JSON.parse(usersJson) : [];

      const emailExists = users.some((u) => u.email.toLowerCase() === email.toLowerCase());
      if (emailExists) {
        setError("An account with this email already exists");
        return;
      }

      const newUser: User = { firstName, lastName, email, password };
      users.push(newUser);
      localStorage.setItem("users", JSON.stringify(users));

      router.replace("/login");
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
        <Text style={{ fontSize: 40, fontWeight: "bold", paddingRight: 5 }}> Sign Up</Text>
      </View>

      <View style={styles.spacerSmall} />

      <View>
        <View style={styles.inputRow}>
          <Text style={styles.inputLabel}>First Name</Text>
          <TextInput
            placeholder="Enter first name"
            placeholderTextColor="#999"
            value={firstName}
            onChangeText={setFirstName}
            style={styles.inputCompact}
          />
        </View>
        <View style={styles.inputRow}>
          <Text style={styles.inputLabel}>Last Name</Text>
          <TextInput
            placeholder="Enter last name"
            placeholderTextColor="#999"
            value={lastName}
            onChangeText={setLastName}
            style={styles.inputCompact}
          />
        </View>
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
        <View style={styles.inputRow}>
          <Text style={styles.inputLabel}>Confirm</Text>
          <TextInput
            placeholder="Confirm password"
            placeholderTextColor="#999"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
            style={styles.inputCompact}
          />
        </View>

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        <View style={styles.buttonWrapper}>
          <TouchableOpacity activeOpacity={0.9} style={styles.primaryButton} onPress={handleSignUp}>
            <Text style={styles.primaryButtonText}>Sign Up</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.footer}>
        <Text>Forgot your username or password?</Text>
        <Text>Tap here to reset.</Text>
      </View>

      <View style={styles.spacerLarge2} />

      <Text style={styles.footerText}>T&Cs associated with signing up.</Text>
    </View>
  );
}
