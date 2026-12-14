
const { adminAuth } = require('./firebaseAdmin');

const verifyFirebaseToken = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).send({
                message: 'Unauthorized Access'
            });
        }

        const token = authHeader.split(' ')[1];

        const decodedToken = await adminAuth.verifyIdToken(token);

        req.user = decodedToken;

        next();

    } catch (error) {
        console.log('Authentication Error:', error.message);

        return res.status(401).send({
            message: 'Invalid or Expired Token'
        });
    }
};

module.exports = verifyFirebaseToken;
