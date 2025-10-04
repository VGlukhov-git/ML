const { Ollama } = require('ollama');

const ollama = new Ollama({ host: 'http://127.0.0.1:11434' })

const init = async () => {
    const messages = [{ role: 'user', content: 'Send all responses with JSON format with keys as actions from next array [action1, action2, action3]' }];

    let response = await ollama.chat({
        model: 'gemma2',
        messages
    });

    console.log(response.message.content);
    
    messages.push({ role: 'user', content: 'Now use ON/OFF as values for each key' })

    response = await ollama.chat({
        model: 'gemma2',
        messages
    });

    messages.push({ role: 'user', content: 'Turn off all lamps' })

    response = await ollama.chat({
        model: 'gemma2',
        messages
    });

    messages.push({ role: 'user', content: 'Turn on the last lamps' })

    response = await ollama.chat({
        model: 'gemma2',
        messages
    });

    console.log(response.message.content);

    messages.push({ role: 'user', content: 'Change amount of lamps to ten' })

    response = await ollama.chat({
        model: 'gemma2',
        messages
    });

    console.log(response.message.content);
}

init();