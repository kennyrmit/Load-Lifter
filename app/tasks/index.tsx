import { useRouter } from "expo-router";
import { Image, Text, TouchableOpacity, View } from "react-native";
import { styles } from "../styles/index.styles";

export default function Index() {
  const router = useRouter();
  
  return (
    <View style={styles.container}>
      <View style={styles.maxlogo}>
      <View style={styles.image}>
        <Image
          source={require("../../assets/images/Load Lifter colour_full.png")}
          style={styles.logo}
        />
      </View>

      <View style={styles.header}>
        <Text style={styles.title}>Load Lifter</Text>
        <Text style={styles.subtitle}>The mental load, handled.</Text>
      </View>
      </View>

      <View style={styles.spacerSmall} />

      <View style={styles.buttonContainer}>
        <TouchableOpacity activeOpacity={0.9} style={styles.button} onPress={() => router.push("/login")}>
          <Text style={styles.primaryButtonText}>Log In</Text>
        </TouchableOpacity>
        <TouchableOpacity activeOpacity={0.9} style={styles.button} onPress={() => router.push("/signup")}>
          <Text style={styles.primaryButtonText}>Sign Up</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.footer}>
        <Text>Need a hand? We're here to help.</Text>
        <Text>Contact Us and we'll sort it out together.</Text>
      </View>

      <View style={styles.spacerLarge} />

      <Text style={styles.footerText}>T&Cs associated with signing up.</Text>
      
    </View>
  );
}