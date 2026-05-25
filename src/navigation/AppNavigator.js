import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from '../screens/HomeScreen';
import CadastrarVeiculoScreen from '../screens/CadastrarVeiculoScreen';
import CompararScreen from '../screens/CompararScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{
          headerStyle: { backgroundColor: '#003478' },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: '700' },
          headerBackTitle: 'Voltar',
        }}
      >
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="CadastrarVeiculo"
          component={CadastrarVeiculoScreen}
          options={{ title: '📝 Cadastrar Veículo' }}
        />
        <Stack.Screen
          name="Comparar"
          component={CompararScreen}
          options={{ title: '🔍 Comparativo Técnico' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
