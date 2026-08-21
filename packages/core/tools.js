export function add(a, b) {
    return a + b;
}

export async function getWeather(cityName) {
    const res = await fetch(
      `https://wttr.in/${encodeURIComponent(cityName)}?format=j1`
    );

    const data= await res.json();
    return data.current_condition[0].temp_C;
}


export const tools = [
  {
      type: 'function',
      function: {
          name: 'add',
          description: 'Do numbers ko add kare',
          parameters: {
              type: 'object',
              properties: {
                  a: { type: 'number' , description: 'First number' },
                  b: { type: 'number' , description: 'Second number' },
              },
              required: ['a', 'b'],
          },
      },
  },
  {
      type: 'function',
      function: {
          name: 'getWeather',
          description: 'Give the weather report',
          parameters: {
              type: 'object',
              properties: {
                  cityName: { type: "string", description: "The name of the city, for example Mumbai or London."}
              },
              required: ["cityName"],
          },
      },
  },

]