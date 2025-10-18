# Weather Forecast App

A fully-featured weather web application built with React.js that provides current weather information and 5-day forecasts.

## Features

- **Search by City**: Search for weather by city name
- **Geolocation**: Automatically detects and displays weather for your current location
- **5-Day Forecast**: View weather forecasts for the next 5 days
- **Dynamic Background**: Background changes based on current weather conditions
- **Unit Conversion**: Toggle between Celsius and Fahrenheit
- **Air Pollution Data**: Displays current air quality index and pollutant levels
- **Climate Forecast**: Optional monthly climate forecast (requires OpenWeatherMap Pro subscription)
- **Responsive Design**: Works on mobile, tablet, and desktop devices
- **Error Handling**: User-friendly error messages

## Setup Instructions

1. Clone the repository
2. Install dependencies:
   ```
   npm install
   ```
3. Create a `.env` file in the root directory with your OpenWeatherMap API key:
   ```
   REACT_APP_OPENWEATHERMAP_API_KEY=your_api_key_here
   ```
   
   **IMPORTANT**: You must replace `your_api_key_here` with your actual OpenWeatherMap API key or the app will not work. Alternatively, you can edit `src/services/weatherService.ts` directly to add your API key.

4. Start the development server:
   ```
   npm start
   ```

## PowerShell Note

If you're using PowerShell on Windows, use a semicolon instead of `&&` to chain commands:

```
cd weather-app ; npm start
```

## Getting an API Key

This app uses the OpenWeatherMap API. To get an API key:

1. Sign up at [OpenWeatherMap](https://openweathermap.org/)
2. Go to your account page and copy your API key
3. Paste it in the `.env` file as shown in the setup instructions, or directly in the `weatherService.ts` file

## API Features Used

- **Current Weather**: Basic weather information
- **5-Day Forecast**: Weather forecast for the next 5 days
- **Air Pollution API**: Current air quality data
- **Climate Forecast API**: Monthly climate prediction (requires Pro subscription)

## Technologies Used

- React.js
- TypeScript
- Axios for API requests
- OpenWeatherMap API
- CSS for styling and animations

## App Structure

- `src/components/`: React components
- `src/services/`: API service functions
- `src/hooks/`: Custom React hooks
- `src/types/`: TypeScript interfaces and types
- `src/styles/`: CSS styles

## Available Scripts

- `npm start`: Runs the app in development mode
- `npm test`: Launches the test runner
- `npm run build`: Builds the app for production
- `npm run eject`: Ejects from Create React App configuration

## License

MIT
