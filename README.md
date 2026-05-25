# Ford Ranger Raptor – Comparador de Concorrentes

Aplicativo mobile React Native (Expo) desenvolvido para a FIAP em parceria com a Ford.  
Permite cadastrar veículos concorrentes ao Ford Ranger Raptor e comparar seus dados técnicos.



## Funcionalidades

| Funcionalidade | Descrição |
|---|---|
| 📋 Lista de Veículos | Exibe todos os concorrentes cadastrados com busca por marca/modelo |
| ➕ Cadastro de Veículo | Formulário completo com todos os aspectos técnicos do dataset Ford |
| 🔎 Busca via API | Integração com a API GustavoSachetto/Api-carros para pré-preencher dados |
| 🔥 Firebase Realtime DB | Persistência na hierarquia: `veiculos/{marca}/{modelo}/{versao}/dadosTecnicos` |
| 📊 Comparativo Técnico | Tela de comparação item a item vs Ford Ranger Raptor com indicadores visuais |
| ⭐ Itens Extras | Cadastro de diferenciais exclusivos do rival que o Raptor não possui |
| 📱 Multiplataforma | Android + iOS via Expo |

---

## Como executar no Android Studio

### Pré-requisitos
- Node.js 18+
- Expo CLI: `npm install -g expo-cli`
- Android Studio com emulador configurado (API 33+)
- JDK 17

### Passos

```bash
# 1. Instalar dependências
npm install

# 2. Iniciar o servidor Expo
npx expo start --android
```

> O Expo abrirá automaticamente no emulador Android.  
> Para rodar num dispositivo físico: instale o app **Expo Go** e escaneie o QR code.

---

## Estrutura do Firebase

```
veiculos/
  {marca_sanitizada}/
    {modelo_sanitizado}/
      {versao_sanitizada}/
        marca: "Mitsubishi"
        modelo: "L200 Triton"
        versao: "Sport 2.4 AT 4x4 2025"
        updatedAt: 1716560000000
        dadosTecnicos/
          potencia: { label: "Potência (cv)", valor: 180, categoria: "Motor & Transmissão" }
          torque:   { label: "Torque (Nm)",   valor: 430, categoria: "Motor & Transmissão" }
          ...
          item_extra_1: { label: "Suspensão FOX", valor: "X", categoria: "4x4 & Off Road", extra: true }
```

---

## API Externa

- **Repositório:** [GustavoSachetto/Api-carros](https://github.com/GustavoSachetto/Api-carros)
- O app tenta buscar dados ao informar o modelo na tela de cadastro
- Campos não encontrados na API podem ser preenchidos manualmente
- O mapeamento converte os campos da API para o formato do dataset Ford

---

## Estrutura de arquivos

```
ford-raptor-app/
├── App.js
├── index.js
├── app.json
├── package.json
└── src/
    ├── navigation/
    │   └── AppNavigator.js          # Stack Navigator (Home → Cadastrar → Comparar)
    ├── screens/
    │   ├── HomeScreen.js            # Lista de concorrentes + busca
    │   ├── CadastrarVeiculoScreen.js # Formulário de cadastro + integração API
    │   └── CompararScreen.js        # Comparativo técnico item a item
    ├── components/
    │   ├── AppButton.js             # Botão reutilizável (primary/secondary/danger)
    │   ├── AppInput.js              # Input reutilizável com label e erro
    │   └── VehicleCard.js           # Card do veículo na lista
    ├── firebase/
    │   ├── config.js                # Configuração Firebase (credenciais do projeto base)
    │   └── vehicleService.js        # CRUD com hierarquia marca/modelo/versao
    └── data/
        ├── raptorSpecs.js           # Dataset completo do Ford Ranger Raptor (xlsx)
        └── carAPI.js                # Integração com Api-carros
```

---

## Legenda do Comparativo

| Ícone | Significado |
|---|---|
| ✅ | Recurso presente nos dois veículos |
| ❌ | Recurso do Raptor **ausente** no rival |
| ⭐ | Recurso **extra** do rival (não existe no Raptor) |
| ➖ | Dado não informado |

---

## Configuração Firebase

As credenciais já estão configuradas no arquivo `src/firebase/config.js` apontando para o projeto `fiap-mobile-b1d17` (mesmo do projeto base FIAP).

Para usar um projeto Firebase próprio, atualize o objeto `firebaseConfig` com suas credenciais e habilite o **Realtime Database** no console Firebase.

---

## FIAP – Desafio Ford 2025

