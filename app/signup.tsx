import { Image, Text, TextInput, View } from "react-native";
import { styles } from "../styles/index.styles";

export default function SignUp() {
    return (
        <View style={styles.container}>
            <View style={styles.cornerlogo}>
                <Image
                    source={require("../assets/images/Load Lifter colour_full.png")}
                    style={styles.miniLogo}
                />
                <Text style={{fontSize: 40, fontWeight: "bold", paddingRight: 5}}> Sign Up</Text>
            </View>

            <View style={styles.spacerSmall} />

            <View>
                <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 15 }}>
                    <Text style={{ width: 100 }}>First Name</Text>
                    <TextInput
                        placeholder="Enter first name"
                        placeholderTextColor="#999"
                        style={{ flex: 0, borderWidth: 1, borderColor: "#ccc", borderRadius: 8, padding: 10 }}
                    />
                </View>
                <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 15 }}>
                    <Text style={{ width: 100 }}>Last Name</Text>
                    <TextInput
                        placeholder="Enter last name"
                        placeholderTextColor="#999"
                        style={{ flex: 0, borderWidth: 1, borderColor: "#ccc", borderRadius: 8, padding: 10 }}
                    />
                </View>
                <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 15 }}>
                    <Text style={{ width: 100 }}>Email address</Text>
                    <TextInput
                        placeholder="Enter email address"
                        placeholderTextColor="#999"
                        style={{ flex: 0, borderWidth: 1, borderColor: "#ccc", borderRadius: 8, padding: 10 }}
                    />
                </View>
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                    <Text style={{ width: 100 }}>Password</Text>
                    <TextInput
                        placeholder="Enter password"
                        placeholderTextColor="#999"
                        secureTextEntry
                        style={{ flex: 1, borderWidth: 1, borderColor: "#ccc", borderRadius: 8, padding: 10 }}
                    />
                </View>
                <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 15 }}>
                    <Text style={{ width: 100 }}>Confirm Password</Text>
                    <TextInput
                        placeholder="Confirm password"
                        placeholderTextColor="#999"
                        secureTextEntry
                        style={{ flex: 1, borderWidth: 1, borderColor: "#ccc", borderRadius: 8, padding: 10 }}
                    />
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
