import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    TextInput,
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
    const [editingUserId, setEditingUserId] = useState<number | null>(null);

    // create table
    const initDB = async () => {
        try {
            const dbConn = await SQLite.openDatabase({ name: "mydb.db", location: "default" });
            setDb(dbConn);

            dbConn.transaction((tx: any) => {
                tx.executeSql(
                    "CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, age INTEGER);",
                    [],
                    () => fetchUsers(dbConn),
                    (error: any) => console.log("Table creation error:", error)
                );
            });
        } catch (err) {
            console.log("DB error:", err);
        }
    };

    useEffect(() => {
        initDB();
    }, []);

    const addUser = () => {
        if (!db) return Alert.alert("Error", "Database not ready yet");
        if (!name || !age) return Alert.alert("Error", "Please enter name and age");

        db.transaction((tx: any) => {
            tx.executeSql(
                "INSERT INTO users (name, age) VALUES (?, ?)",
                [name, age],
                () => {
                    fetchUsers(db);
                    setName(""); setAge("");
                },
                (error: any) => console.log("Insert error:", error)
            );
        });
    };

    const updateUser = () => {
        if (!db) return Alert.alert("Error", "Database not ready yet");
        if (!name || !age) return Alert.alert("Error", "Please enter name and age");
        if (editingUserId === null) return;

        db.transaction((tx: any) => {
            tx.executeSql(
                "UPDATE users SET name = ?, age = ? WHERE id = ?",
                [name, age, editingUserId],
                () => {
                    fetchUsers(db);
                    setName("");
                    setAge("");
                    setEditingUserId(null); // reset editing state
                },
                (error: any) => console.log("Update error:", error)
            );
        });
    };

    const fetchUsers = (dbConn: any) => {
        dbConn.transaction((tx: any) => {
            tx.executeSql("SELECT * FROM users", [], (_: any, results: any) => {
                const data = Array.from({ length: results.rows.length }, (_, i) => results.rows.item(i));
                setUsers(data);
            });
        });
    };

    const deleteUser = (id: number) => {
        db.transaction((tx: any) => {
            tx.executeSql(
                "DELETE FROM users WHERE id = ?",
                [id],
                () => fetchUsers(db),
                (error: any) => console.log("Delete error:", error)
            );
        });
    };

    const editUser = (user: any) => {
        setName(user.name);
        setAge(String(user.age));
        setEditingUserId(user.id);
    };

    return (
        <View style={styles.container}>
            <Text style={styles.heading}>{editingUserId ? "Update User" : "Add User"}</Text>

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

            <TouchableOpacity
                onPress={editingUserId ? updateUser : addUser}
                style={styles.saveBtn}
            >
                <Text style={styles.saveText}>
                    {editingUserId ? "Update User" : "Save User"}
                </Text>
            </TouchableOpacity>

            <Text style={styles.heading}>Users List</Text>
            <FlatList
                data={users}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => (
                    <View style={styles.userRow}>
                        <View>
                            <Text style={styles.listItem}>{item.id}. Name : {item.name}</Text>
                            <Text style={styles.listItem}>Age : {item.age}</Text>
                        </View>
                        <View style={{ flexDirection: "row", gap: 10 }}>
                            <TouchableOpacity
                                style={styles.editBtn}
                                onPress={() => editUser(item)}
                            >
                                <Text style={styles.btnText}>Edit</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.deleteBtn}
                                onPress={() => deleteUser(item.id)}
                            >
                                <Text style={styles.btnText}>Delete</Text>
                            </TouchableOpacity>
                        </View>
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
        color: "black"
    },
    userRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingVertical: 5,
        borderBottomWidth: 1,
        borderBottomColor: "#eee",
    },
    saveBtn: {
        backgroundColor: "#541212",
        padding: 10,
        borderRadius: 5,
        marginBottom: 10,
    },
    saveText: {
        color: "#F7F7F7",
        fontWeight: "bold",
        textAlign: "center",
        fontSize: 18
    },
    editBtn: {
        backgroundColor: "#0F0E0E",
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 5
    },
    deleteBtn: {
        backgroundColor: "#468A9A",
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 5
    },
    btnText: {
        color: "#F7F7F7",
        fontWeight: "bold"
    },
});

export default AddEntries;
