import jwt from "jsonwebtoken"
//To create a encrypted form for the username and id
const generateToken = (userId, res) => {
    // jwt --> jsonwebtoken
    // jsonwebtoken --> For authentication process, this joins the user id and then the secret key, gives a encrypted string
    // expiresIn -->  Is the key that will expire after the 15 days and then need to login again
    // jwt.sign --> Like an envelope
    const token = jwt.sign({userId}, process.env.JWT_SECRET, {
        expiresIn : "15d"
    });
    // jwt --> jsonwebtoken
    // jwt id the name of the cookie and we are passing the token here
    res.cookie("jwt", token, {
        // 15 days, 24 hours, 60 mins and 1000 secs 
        maxAge : 15*24*60*1000,
        // Handle only the http request
        httpOnly : true, // prevent xss attact
        sameSite : "strict", //prevent CSRF attacks
        // Here always development phase will be in false
        secure : process.env.NODE_ENV !== "development"
    })
}

export default generateToken;