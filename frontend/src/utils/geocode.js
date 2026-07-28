export const reverseGeocode = async (lat, lng) => {
    try {
        const response = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`);
        const data = await response.json();
        if (data && data.address) {
            // Construct a readable address
            const { road, suburb, city, state, postcode, country } = data.address;
            const parts = [
                road,
                suburb,
                city,
                state,
                country,
                postcode ? `- ${postcode}` : ''
            ].filter(Boolean); // Remove undefined/empty parts
            
            return {
                formattedAddress: parts.join(', '),
                rawAddress: data.address
            };
        }
        return { formattedAddress: "Address not found" };
    } catch (error) {
        console.error("Geocoding failed:", error);
        return { formattedAddress: "Failed to fetch address" };
    }
};
