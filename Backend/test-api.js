import jwt from 'jsonwebtoken';

const userId = '69d231d21938728dbb77092a';
const token = jwt.sign({ id: userId }, 'my_super_secret_jwt_key_12345', { expiresIn: '1h' });

const run = async () => {
    console.log("Fetching /api/ai/writing/evaluate ...");
    try {
        const res = await fetch(`http://127.0.0.1:5000/api/ai/writing/evaluate?userId=${userId}`, {
            method: 'POST',
            bg: null,
            headers: { 
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                text: "Today I go to the supermarket. I buys some apples and a few breads. Then I walk home and played video games."
            })
        });
        const text = await res.text();
        console.log("Status:", res.status);
        console.log("Body:", text);
    } catch (err) {
        console.error("Fetch Error:", err);
    }
}
run();
