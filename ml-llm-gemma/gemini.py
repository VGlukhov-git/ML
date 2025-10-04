import ollama
import asyncio

from ollama import AsyncClient

# ollama.chat(model='gemma2', messages=[
#             {'role': 'user', 'content': 'Write a response as a JSON object with three actions. Where each key is like "action1". For values for these keys use ON or OFF words. Just send JSON as a response'}])

# response = ollama.chat(model="gemma2", messages=[
#     {'role': 'user', 'content': 'Write a response as a JSON object with three actions. Where each key is like "action1". For values for these keys use ON or OFF words. Just send JSON as a response'},
#     {"role": 'user', 'content': "TUrn off all lamps, except number one"}])


# response = ollama.chat(model="gemma2", messages=[
#     {'role': 'user', 'content': 'Write a response as a JSON object with three actions. Where each key is like "action1". For values for these keys use ON or OFF words. Just send JSON string as a response'},
#     {"role": 'user', 'content': "TUrn off all lamps"},
#     {"role": 'user', 'content': "TUrn on lamp number two"},
#     {"role": 'user', 'content': "TUrn on lamp the last lamp"}])
# print(response['message']['content'])


# response = ollama.chat(model="gemma2", messages=[
#     {"role": 'user', 'content': "TUrn off all lamps"},
#     {"role": 'user', 'content': "TUrn on lamp number two"},
#     {"role": 'user', 'content': "TUrn on lamp the last lamp"}])
# print(response['message']['content'])


async def main():
    client = AsyncClient()

    response = await client.generate('gemma2', 'Send all responses with JSON format with keys as actions from next array [action1, action2, action3]. Use ON/OFF as values for these keys. Change amount of actions to ten and switch all to off. ')
    response = await client.chat(model="gemma2", messages=[
        {"role": 'user', 'content': "TUrn off all lamps"},
        {"role": 'user', 'content': "TUrn on lamp number two"},
        {"role": 'user', 'content': "TUrn on lamp the last lamp"}])
    print(response['message'].content)

if __name__ == '__main__':
    asyncio.run(main())
