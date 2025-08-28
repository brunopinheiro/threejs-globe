const openWeatherMapAppId = '52b13486001632f0e8b416b34fc7d297';
const openMeteoForecastApiUrl = 'https://api.open-meteo.com/v1/forecast';

const FEELS_LIKE_IDX = 0;
const UV_INDEX_IDX = 9;


const defaultLocation = {
    lat: 43.6532,
    lng: -79.3832,
    name: "Toronto, CA"
}

function getUserLocation(callback) {
    if(navigator.geolocation) {
        navigator.geolocation.getCurrentPosition((location) => {
            const lat = location.coords.latitude;
            const lng = location.coords.longitude;
            fetch(`https://api.openweathermap.org/geo/1.0/reverse?lat=${lat}8&lon=${lng}&limit=5&appid=${openWeatherMapAppId}`)
                .then((res) => res.json())
                .then((resBody) => callback(lat, lng, `${resBody[0].name}, ${resBody[0].country}`));
        }, () => {
            alert(`Failed to fetch user's current location. Using default location: ${defaultLocation.name}`);
            callback(defaultLocation.lat, defaultLocation.lng, defaultLocation.name);
        });
    } else {
        alert(`Geolocation is not supported by the browser. Using default location: ${defaultLocation.name}`);
        callback(defaultLocation.lat, defaultLocation.lng, defaultLocation.name);
    }
}

/* function getUvTextureUrl(env = 'prod') {
    return env == 'dev' ?
        'assets/uv_index_map.jpg' :
        `https://tile.openweathermap.org/map/temp_new/0/0/0.png?appid=${openWeatherMapAppId}`; */

function getUvTextureUrl() {
    return 'assets/uv_index_map.png';
}

function getWeatherForecast(lat, lng, callback) {
    let requestUrl = openMeteoForecastApiUrl;
    requestUrl = `${requestUrl}?latitude=${lat}&longitude=${lng}`;
    requestUrl = `${requestUrl}&minutely_15=temperature_2m,relativehumidity_2m,apparent_temperature,windspeed_10m,direct_radiation`;
    requestUrl = `${requestUrl}&hourly=cloudcover,uv_index`;
    requestUrl = `${requestUrl}&timezone=America%2FSao_Paulo`;
    requestUrl = `${requestUrl}&timeformat=unixtime`;

    fetch(requestUrl)
        .then((res) => res.json())
        .then((forecast) => calculateDiscount(
            forecast.minutely_15.apparent_temperature[FEELS_LIKE_IDX],
            forecast.hourly.uv_index[UV_INDEX_IDX]
        ))
        .then(callback)
        .catch((err) => console.log(`Failed while fetching forecast data: ${err}`));
}

function calculateDiscount(feelsLike, uvIndex) {
    if(uvIndex === 0) {
        return 0.;
    }

    const baseDiscountUvIndex = uvIndex * 7;
    const baseDiscountTemperature = (Math.abs(feelsLike - 40.) / 40.) * 30.;
    return Math.round(
        Math.min(100, baseDiscountUvIndex + baseDiscountTemperature)
    )
}

export { getUserLocation, getUvTextureUrl, getWeatherForecast }