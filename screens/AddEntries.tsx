import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    TextInput,
    Button,
    FlatList,
    StyleSheet,
    Alert,
    TouchableOpacity,
} from "react-native";
import SQLite from "react-native-sqlite-storage";

SQLite.enablePromise(true);

const AddEntries = () => {
    const [db, setDb] = useState<any>(null);
    const [name, setName] = useState("");
    const [age, setAge] = useState("");
    const [users, setUsers] = useState<any[]>([]);

    // Open database + create table
    useEffect(() => {
        const initDB = async () => {
            try {
                const dbConn = await SQLite.openDatabase({
                    name: "mydb.db",
                    location: "default",
                });
                console.log("Database opened");

                setDb(dbConn);

                dbConn.transaction((tx: any) => {
                    tx.executeSql(
                        "CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, age INTEGER);",
                        [],
                        () => {
                            console.log("Table ready");
                            fetchUsers(dbConn);
                        },
                        (error: any) => console.log("Table creation error:", error)
                    );
                });
            } catch (err) {
                console.log("DB error:", err);
            }
        };

        initDB();
    }, []);

    const addUser = () => {
        if (!db) {
            Alert.alert("Error", "Database not ready yet");
            return;
        }
        if (!name || !age) {
            Alert.alert("Error", "Please enter name and age");
            return;
        }

        db.transaction((tx: any) => {
            tx.executeSql(
                "INSERT INTO users (name, age) VALUES (?, ?)",
                [name, age],
                () => {
                    console.log("User inserted");
                    fetchUsers(db);
                    setName("");
                    setAge("");
                },
                (error: any) => {
                    console.log("Insert error:", error);
                }
            );
        });
    };

    const fetchUsers = (dbConn: any) => {
        if (!dbConn) return;

        dbConn.transaction((tx: any) => {
            tx.executeSql("SELECT * FROM users", [], (tx: any, results: any) => {
                const rows = results.rows;
                let data: any[] = [];
                for (let i = 0; i < rows.length; i++) {
                    data.push(rows.item(i));
                }
                console.log("Users fetched:", data);
                setUsers(data);
            });
        });
    };

    const deleteUser = (id: number) => {
        if (!db) return;

        db.transaction((tx: any) => {
            tx.executeSql(
                "DELETE FROM users WHERE id = ?",
                [id],
                () => {
                    console.log("User deleted");
                    fetchUsers(db);
                },
                (error: any) => {
                    console.log("Delete error:", error);
                }
            );
        });
    };

    return (
        <View style={styles.container}>
            <Text style={styles.heading}>Add User</Text>

            <TextInput
                style={styles.input}
                placeholder="Enter name"
                placeholderTextColor="#888"
                value={name}
                onChangeText={setName}
            />
            <TextInput
                style={styles.input}
                placeholder="Enter age"
                placeholderTextColor="#888"
                value={age}
                onChangeText={setAge}
                keyboardType="numeric"
            />

            {/* <Button title="Save User" onPress={addUser} /> */}
            <TouchableOpacity onPress={addUser}
                style={{
                    backgroundColor: '#C59560',
                    padding: 10,
                    borderRadius: 5,
                }}>
                <Text
                    style={{
                        color: '#000',
                        fontWeight: 'bold',
                        textAlign: 'center',
                        fontSize: 18
                    }}>
                    Save User</Text>
            </TouchableOpacity>

            <Text style={styles.heading}>Users List</Text>
            <FlatList
                data={users}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => (
                    <View style={styles.userRow}>
                        <View>
                            <Text style={[styles.listItem]}>
                                {item.id}. Name : {item.name}
                            </Text>
                            <Text style={[styles.listItem]}>
                                Age : {item.age}
                            </Text>
                        </View>
                        <TouchableOpacity
                            style={styles.deleteBtn}
                            onPress={() => deleteUser(item.id)}
                        >
                            <Text style={styles.deleteText}>Delete</Text>
                        </TouchableOpacity>
                    </View>
                )}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        backgroundColor: "#fff"
    },
    heading: {
        fontSize: 20,
        fontWeight: "bold",
        marginTop: 20,
        marginBottom: 10
    },
    input: {
        borderWidth: 1,
        borderColor: "#ccc",
        padding: 10,
        marginVertical: 5,
        borderRadius: 5,
        color: "black",
    },
    listItem: {
        fontSize: 16,
        paddingVertical: 4,
        color: "black",
    },
    userRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingVertical: 5,
        borderBottomWidth: 1,
        borderBottomColor: "#eee",
    },
    deleteBtn: {
        backgroundColor: "#3338A0",
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 5,
    },
    deleteText: { color: "#fff", fontWeight: "bold" },
});

export default AddEntries;
