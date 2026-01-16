import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod/mini";

const server = new McpServer({
    name: "weather-mcp-server",
    version: "1.0.0",
    description: "A MCP server that provides weather information.",
});

server.tool(
    'get-weather',
    'Retrieves current weather information for a given location.',
    {
        city: z.string(), // The name of the city to get the weather for.
    },
    async ({ city }) => {
        //Get weather statically
        const respone = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=10&language=en&format=json`);
        const data = await respone.json();
        
        //handle city not found
        if (!data.results || data.results.length === 0) {
            return {
                content: [
                    {
                        type: 'text',
                        text: `City "${city}" not found. Please check the city name and try again.`
                    }
                ]
            }
        }

        // get latitude and longitude of the first result
        const { latitude, longitude } = data.results[0];
        const weatherResponse = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&hourly=temperature_2m`);
        const weatherData = await weatherResponse.json();
        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify(weatherData,null,2),
                }
            ]
        }
    }
);

const transport = new StdioServerTransport();
server.connect(transport);
