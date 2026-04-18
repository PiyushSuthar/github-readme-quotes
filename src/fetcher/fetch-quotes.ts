import axios from 'axios';

interface ParseDataParams {
  text: string;
  author: string;
}

interface ParseDataReturn {
  quote: string;
  author: string;
}

type Categories = Record<string, () => Promise<ParseDataReturn>>;

const parseData = (data: ParseDataParams): ParseDataReturn => {
  return {
    quote: data.text,
    author: data.author
  };
};

// Recursively find a random quote of correct length.
const randomQuote = (data: ParseDataParams[]): ParseDataParams => {
  // Filter out invalid entries.
  const validQuotes = data.filter(
    quote => quote && typeof quote.text === 'string'
  );

  // If no valid quotes exist, throw an error.
  if (validQuotes.length === 0) {
    throw new Error('No valid quotes found in the data.');
  }

  // Get a random quote.
  let randQuote = validQuotes[Math.floor(Math.random() * validQuotes.length)];

  // Check length and recurse if necessary.
  return randQuote.text.length < 220 ? randQuote : randomQuote(validQuotes);
};

async function handleStoic(): Promise<ParseDataReturn> {
  const URL = 'https://stoic.tekloon.net/stoic-quote';

  let response;
  try {
    response = await axios.get(URL);
  } catch (e) {
    throw new Error('Error on fetching stoic quote');
  }

  /* Returns in form of 
  {
  data : {
    quote: 
    author:
  } 
  }
  
  */
  const data: ParseDataReturn = response.data.data;
  return data;
}

// prettier-ignore
// Mapping quote categories to handler functions
let categories: Categories = {
  "stoic": handleStoic
};

export async function fetchQuotes(
  category: string | undefined
): Promise<ParseDataReturn> {
  // Check non-existent category
  if (category) {
    if (categories[category] == undefined) {
      category = 'default';
    }
  }

  if (!category || category == 'default') {
    const response = await axios.get(
      'https://github.com/mudroljub/programming-quotes-api/raw/master/data/quotes.json'
    );

    const data: ParseDataParams[] = response.data;

    // Validate the fetched data.
    if (!Array.isArray(data)) {
      throw new Error('Fetched data is not an array.');
    }

    // Get a random quote.
    let randQuote = randomQuote(data);

    // Parse the data and return it.
    return parseData(randQuote);
  } else {
    const handlerFunction = categories[category];

    return handlerFunction();
  }
}
