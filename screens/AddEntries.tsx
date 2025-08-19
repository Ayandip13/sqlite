import { View, Text, TextInput, Button } from 'react-native'
import React, { useState } from 'react'

const AddEntries = () => {
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')

    return (
        <View
            style={{
                alignItems: 'center',
                paddingTop: 100,
                rowGap: 10
            }}>
            <TextInput
                style={{
                    borderWidth: 0.5,
                    borderColor: 'black',
                    width: 300,
                    borderRadius: 10,
                    paddingHorizontal: 10,
                }}
                value={name}
                onChangeText={text => setName(text)}
                placeholder='Add Your Name'
            />
            <TextInput
                style={{
                    borderWidth: 0.5,
                    borderColor: 'black',
                    width: 300,
                    borderRadius: 10,
                    paddingHorizontal: 10,
                }}
                value={email}
                onChangeText={text => setEmail(text)}
                placeholder='Add a a new Email'
            />
            <TextInput
                style={{
                    borderWidth: 0.5,
                    borderColor: 'black',
                    width: 300,
                    borderRadius: 10,
                    paddingHorizontal: 10,
                }}
                value={password}
                onChangeText={text => setPassword(text)}
                placeholder='Add a new Password'
            />
            <Button
                title='Submit'
                onPress={() => console.log(name, email, password)}
            />
        </View>
    )
}

export default AddEntries