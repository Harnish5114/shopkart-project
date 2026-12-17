
const path = require("path");

// Load environment variables
const envPath = path.resolve(__dirname, "../frontend/.env");
require("dotenv").config({ path: envPath });

const jwt = require("jsonwebtoken");
const express = require("express");
const cors = require("cors");
const { MongoClient, ObjectId } = require("mongodb");
const bcrypt = require("bcrypt");

const app = express();


// ==========================
// MIDDLEWARE
// ==========================

app.use(cors());
app.use(express.json());

app.use(express.static(path.join(__dirname, "../frontend")));


// ==========================
// ENVIRONMENT VARIABLES
// ==========================

const mongoUri = process.env.MONGODB_URI;
const jwtSecret = process.env.JWT_SECRET;

if (!mongoUri) {
    throw new Error(`MONGODB_URI is not configured in ${envPath}`);
}

if (!jwtSecret) {
    throw new Error(`JWT_SECRET is not configured in ${envPath}`);
}


// ==========================
// MONGODB CONNECTION
// ==========================

const client = new MongoClient(mongoUri);

const db = client.db("ShopKart");

const users = db.collection("users");
const cart = db.collection("cart");
const product = db.collection("realproduct");
const addressdb = db.collection("address");
const orders = db.collection("orders");
const wishlist = db.collection("wishlist");


// ==========================
// JWT AUTHENTICATION
// ==========================

const authenticateToken = (req, res, next) => {

    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({
            message: "Access denied. Token required."
        });
    }

    // Support Bearer token and direct token
    const token = authHeader.startsWith("Bearer ")
        ? authHeader.split(" ")[1]
        : authHeader;

    if (!token) {
        return res.status(401).json({
            message: "Invalid token format"
        });
    }

    try {

        const decoded = jwt.verify(token, jwtSecret);

        req.user = decoded;

        next();

    } catch (error) {

        return res.status(401).json({
            message: "Invalid or expired token"
        });

    }

};


// ==========================
// SIGNUP
// ==========================

app.post("/signup", async (req, res) => {

    try {

        const { name, email, password, dob } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Name, email and password are required"
            });
        }

        const existingUser = await users.findOne({ email });

        if (existingUser) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = {
            name,
            email,
            password: hashedPassword,
            dob
        };

        await users.insertOne(user);

        res.status(201).json({
            message: "Signup successful"
        });

    } catch (error) {

        console.error("Signup error:", error);

        res.status(500).json({
            message: "Signup failed"
        });

    }

});


// ==========================
// LOGIN
// ==========================

app.post("/login", async (req, res) => {

    try {

        const { email, password } = req.body;

        const user = await users.findOne({ email });

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const passwordMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            { userId: user._id },
            jwtSecret,
            { expiresIn: "1h" }
        );

        res.status(200).json({
            message: "Login successful",
            token
        });

    } catch (error) {

        console.error("Login error:", error);

        res.status(500).json({
            message: "Login failed"
        });

    }

});


// ==========================
// PROFILE
// ==========================

app.get("/profile", authenticateToken,async (req, res) => {

    const user = await users.findOne({

    _id: new ObjectId(req.user.userId),
    
    });

    if(user){
    res.json({
        message: "Profile accessed",
        userId: req.user.userId,
         name: user.name,
        email: user.email,
        dob: user.dob
       
    });
    }else{
        res.status(404).json({
            message:"User not found"
        });
    }

    
});


app.put("/profile", authenticateToken, async (req, res) => {
   
    console.log("PUT PROFILE ROUTE IS WORKING");
    const { name, email, dob } = req.body;
    const userId = req.user.userId;

    try {

        if (!name || !email || !dob) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        const existingUser = await users.findOne({
            email: email,
            _id: { $ne: new ObjectId(userId) }
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Email is already registered"
            });
        }

        const updateResult = await users.updateOne(
            { _id: new ObjectId(userId) },
            {
                $set: {
                    name: name,
                    email: email,
                    dob: dob
                }
            }
        );

        if (updateResult.matchedCount === 0) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            message: "Profile updated successfully"
        });

    } catch (error) {

        console.error("Profile update error:", error);

        res.status(500).json({
            message: "Failed to update profile"
        });

    }

    console.log("PUT /profile ROUTE REGISTERED");

});







// ==========================
// GET PRODUCTS
// ==========================

app.get("/products", async (req, res) => {

    try {

        const result = await product.find({}).toArray();

        res.json(result);

    } catch (error) {

        console.error("Products error:", error);

        res.status(500).json({
            message: "Failed to fetch products"
        });

    }

});


// ==========================
// ADD PRODUCT TO CART
// ==========================

app.post("/cart", authenticateToken, async (req, res) => {

    try {

        const productId = Number(req.body.productId);
        const userId = String(req.user.userId);

        if (!Number.isInteger(productId) || productId < 1) {
            return res.status(400).json({
                message: "Invalid product ID"
            });
        }

        const productExists = await product.findOne({
            id: productId
        });
        if (!productExists) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        const result = await cart.updateOne(
            {
                userId,
                productId
            },
            {
                $inc: { quantity: 1 }
            },
            {
                upsert: true
            }
        );

        res.json({
            message: result.upsertedCount
                ? "Product added to cart"
                : "Product quantity increased"
        });

    } catch (error) {

        console.error("Add cart error:", error);

        res.status(500).json({
            message: "Failed to add product to cart"
        });

    }

});


// ==========================
// GET CART PRODUCTS
// ==========================

app.get("/cart", authenticateToken, async (req, res) => {

    try {

        const cartItems = await cart.find({
            userId: String(req.user.userId)
        }).toArray();

        const productsInCart = [];

        for (const item of cartItems) {

            const foundProduct = await product.findOne({
                id: Number(item.productId)
            });

            if (foundProduct) {

                productsInCart.push({
                    ...foundProduct,
                    quantity: item.quantity || 1
                });

            }

        }

        res.json(productsInCart);

    } catch (error) {

        console.error("Get cart error:", error);

        res.status(500).json({
            message: "Failed to load cart"
        });

    }

});


// ==========================
// UPDATE CART QUANTITY
// ==========================

app.put("/cart", authenticateToken, async (req, res) => {

    try {

        const productId = Number(req.body.productId);
        const quantity = Number(req.body.quantity);
        const userId = String(req.user.userId);

        if (!Number.isInteger(productId) || productId < 1 ||
            !Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({
                message: "Invalid product ID or quantity"
            });
        }

        await cart.updateOne(
            { userId, productId },
            {
                $set: {
                    quantity
                }
            }
        );

        res.json({
            message: "Quantity updated"
        });

    } catch (error) {

        console.error("Update cart error:", error);

        res.status(500).json({
            message: "Failed to update quantity"
        });

    }

});


// ==========================
// REMOVE CART PRODUCT
// ==========================

app.delete("/cart", authenticateToken, async (req, res) => {

    try {

        const productId = Number(req.body.productId);
        const userId = String(req.user.userId);

        await cart.deleteOne({
            userId,
            productId
        });

        res.json({
            message: "Product removed from cart"
        });

    } catch (error) {

        console.error("Delete cart error:", error);

        res.status(500).json({
            message: "Failed to remove product from cart"
        });

    }

});


// ==========================
// GET ALL PRODUCTS
// ==========================

app.get("/product", async (req, res) => {

    try {

        const items = await product.find({}).toArray();

        res.json(items);

    } catch (error) {

        console.error("Get product error:", error);

        res.status(500).json({
            message: "Failed to fetch products"
        });

    }

});


// ==========================
// ADDRESS ROUTES
// ==========================

console.log("ADDRESS ROUTES LOADED");


// POST - ADD ADDRESS

app.post("/address", authenticateToken, async (req, res) => {

    console.log("POST /address REQUEST RECEIVED");

    try {

        const {
            name,
            mobileno,
            house,
            area,
            city,
            state,
            pincode
        } = req.body;


        // Required fields validation
        if (
            !name ||
            !mobileno ||
            !house ||
            !area ||
            !city ||
            !state ||
            !pincode
        ) {

            return res.status(400).json({
                message: "All address fields are required"
            });

        }


        // Mobile validation
        if (!/^[6-9]\d{9}$/.test(mobileno)) {

            return res.status(400).json({
                message: "Invalid mobile number"
            });

        }


        // Pincode validation
        if (!/^\d{6}$/.test(pincode)) {

            return res.status(400).json({
                message: "Invalid pincode"
            });

        }


        // Create address document
        const address = {

            userId: String(req.user.userId),

            name,

            mobileno,

            house,

            area,

            city,

            state,

            pincode,

            createdAt: new Date()

        };


        // Insert address into MongoDB
        const result = await addressdb.insertOne(address);


        res.status(201).json({

            message: "Address added successfully",

            addressId: result.insertedId

        });

    } catch (error) {

        console.error("Address saving error:", error);

        res.status(500).json({

            message: "Failed to add address"

        });

    }

});


// GET - FETCH USER ADDRESSES

app.get("/address", authenticateToken, async (req, res) => {

    console.log("GET /address REQUEST RECEIVED");

    try {

        const addresses = await addressdb.find({

            userId: String(req.user.userId)

        }).toArray();


        res.json(addresses);

    } catch (error) {

        console.error("Address fetching error:", error);

        res.status(500).json({

            message: "Failed to fetch addresses"

        });

    }

});

// ==========================
// PLACE ORDER
// ==========================

app.post("/orders", authenticateToken, async (req, res) => {

    const userId = String(req.user.userId);
    const {
        addressId,
        paymentMethod,
        checkoutRequestId,
        productId: requestedProductId
    } = req.body;
    const selectedProductId = requestedProductId === undefined ||
        requestedProductId === null || requestedProductId === ""
        ? null
        : Number(requestedProductId);

    if (!addressId || !ObjectId.isValid(addressId)) {
        return res.status(400).json({
            message: "A valid delivery address is required"
        });
    }

    if (!checkoutRequestId || typeof checkoutRequestId !== "string" ||
        checkoutRequestId.length > 100) {
        return res.status(400).json({
            message: "A valid checkout request ID is required"
        });
    }

    if (selectedProductId !== null &&
        (!Number.isInteger(selectedProductId) || selectedProductId < 1)) {
        return res.status(400).json({
            message: "Invalid product ID"
        });
    }

    if (!["COD", "UPI", "CARD"].includes(paymentMethod)) {
        return res.status(400).json({
            message: "Select a valid payment method"
        });
    }

    if (paymentMethod !== "COD") {
        return res.status(409).json({
            message: "Online payment gateway integration is pending. No order or payment was submitted."
        });
    }

    try {
        const existingOrder = await orders.findOne({
            userId,
            checkoutRequestId
        });
        if (existingOrder) {
            return res.status(200).json({
                message: "Order already placed",
                orderId: String(existingOrder._id)
            });
        }

        const address = await addressdb.findOne({
            _id: new ObjectId(addressId),
            userId
        });
        if (!address) {
            return res.status(404).json({
                message: "Delivery address not found"
            });
        }

        const cartQuery = { userId };
        if (selectedProductId !== null) {
            cartQuery.productId = selectedProductId;
        }
        const cartItems = await cart.find(cartQuery).toArray();
        if (cartItems.length === 0) {
            return res.status(400).json({
                message: "Your cart is empty"
            });
        }

        const orderItems = [];
        for (const item of cartItems) {
            const productDetails = await product.findOne({
                id: Number(item.productId)
            });
            if (!productDetails) {
                return res.status(400).json({
                    message: "A product in your cart is no longer available"
                });
            }

            const quantity = Number(item.quantity) || 1;
            const price = Number(productDetails.price);
            if (!Number.isInteger(quantity) || quantity < 1 ||
                !Number.isFinite(price) || price < 0) {
                return res.status(400).json({
                    message: "A cart item has invalid price or quantity data"
                });
            }

            orderItems.push({
                productId: Number(item.productId),
                name: productDetails.name,
                image: productDetails.image,
                price,
                quantity,
                subtotal: price * quantity
            });
        }

        const itemsTotal = orderItems.reduce(
            (total, item) => total + item.subtotal,
            0
        );
        const deliveryCharge = 0;
        const order = {
            userId,
            checkoutRequestId,
            address: {
                name: address.name,
                mobileno: address.mobileno,
                house: address.house,
                area: address.area,
                city: address.city,
                state: address.state,
                pincode: address.pincode
            },
            items: orderItems,
            itemsTotal,
            deliveryCharge,
            grandTotal: itemsTotal + deliveryCharge,
            paymentMethod: "COD",
            paymentStatus: "pending",
            status: "placed",
            createdAt: new Date()
        };

        const result = await orders.insertOne(order);
        if (selectedProductId === null) {
            await cart.deleteMany({ userId });
        } else {
            await cart.deleteOne({
                userId,
                productId: selectedProductId
            });
        }

        return res.status(201).json({
            message: "Order placed successfully",
            orderId: String(result.insertedId)
        });
    } catch (error) {
        if (error.code === 11000) {
            const existingOrder = await orders.findOne({
                userId,
                checkoutRequestId
            });
            if (existingOrder) {
                return res.status(200).json({
                    message: "Order already placed",
                    orderId: String(existingOrder._id)
                });
            }
        }

        console.error("Place order error:", error);
        return res.status(500).json({
            message: "Failed to place order"
        });
    }

});


/* ================================
   WISHLIST UNIQUE INDEX
================================ */

// Run once after connecting to MongoDB
wishlist.createIndex(
    { userId: 1, productId: 1 },
    { unique: true }
);

/* ================================
   GET WISHLIST PRODUCTS
================================ */

app.get("/wishlist", authenticateToken, async (req, res) => {

    try {

        // Get logged-in user's ID
        const userId = String(req.user.userId);

        // Find wishlist items of this user
        const wishlistItems = await wishlist.find({
            userId
        }).toArray();

        // Find complete product details
        const productsInWishlist = await Promise.all(

            wishlistItems.map(async (item) => {

                return await product.findOne({
                    id: Number(item.productId)
                });

            })

        );

        // Remove missing products
        const validProducts = productsInWishlist.filter(Boolean);

        return res.status(200).json(validProducts);

    } catch (error) {

        console.error("Get Wishlist Error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });

    }

});

/* ================================
   POST PRODUCT TO WISHLIST
================================ */

app.post("/wishlist", authenticateToken, async (req, res) => {

    try {

        // Get product ID from frontend
        const productId = Number(req.body.productId);

        // Get logged-in user ID
        const userId = String(req.user.userId);

        // Validate product ID
        if (!Number.isInteger(productId) || productId < 1) {

            return res.status(400).json({
                message: "Invalid product ID"
            });

        }

        // Check whether product exists
        const productExists = await product.findOne({
            id: productId
        });

        if (!productExists) {

            return res.status(404).json({
                message: "Product not found"
            });

        }

        // Check duplicate wishlist product
        const alreadyAdded = await wishlist.findOne({
            userId,
            productId
        });

        if (alreadyAdded) {

            return res.status(409).json({
                message: "Product already exists in wishlist"
            });

        }

        // Insert product into wishlist
        const result = await wishlist.insertOne({

            userId,
            productId,
            createdAt: new Date()

        });

        return res.status(201).json({

            message: "Product added to wishlist",
            wishlistId: result.insertedId

        });

    } catch (error) {

        console.error("Add Wishlist Error:", error);

        // Handle duplicate key error
        if (error.code === 11000) {

            return res.status(409).json({
                message: "Product already exists in wishlist"
            });

        }

        return res.status(500).json({
            message: "Internal server error"
        });

    }

});

/* ================================
   DELETE PRODUCT FROM WISHLIST
================================ */

app.delete("/wishlist/:id", authenticateToken, async (req, res) => {

    try {

        // Get product ID from URL
        const productId = Number(req.params.id);

        // Get logged-in user ID
        const userId = String(req.user.userId);

        // Validate product ID
        if (!Number.isInteger(productId) || productId < 1) {

            return res.status(400).json({
                message: "Invalid product ID"
            });

        }

        // Delete only this user's wishlist product
        const result = await wishlist.deleteOne({

            userId,
            productId

        });

        // Check whether product was deleted
        if (result.deletedCount === 0) {

            return res.status(404).json({
                message: "Wishlist product not found"
            });

        }

        return res.status(200).json({

            message: "Product removed from wishlist"

        });

    } catch (error) {

        console.error("Delete Wishlist Error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });

    }

});


// ==========================
// CHANGE PASSWORD
// ==========================

app.put("/change-password", authenticateToken, async (req, res) => {

    try {

        const { currentPassword, newPassword } = req.body;

        // Check required fields
        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                message: "All password fields are required"
            });
        }

        // Validate new password
        if (newPassword.length < 8) {
            return res.status(400).json({
                message: "New password must contain at least 8 characters"
            });
        }

        // Get logged-in user
        const userId = req.user.userId;

        const user = await users.findOne({
            _id: new ObjectId(userId)
        });

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        // Verify current password
        const passwordMatch = await bcrypt.compare(
            currentPassword,
            user.password
        );

        if (!passwordMatch) {
            return res.status(400).json({
                message: "Current password is incorrect"
            });
        }

        // Hash new password
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        // Update MongoDB
        await users.updateOne(
            { _id: new ObjectId(userId) },
            {
                $set: {
                    password: hashedPassword
                }
            }
        );

        return res.status(200).json({
            message: "Password changed successfully"
        });

    } catch (error) {

        console.error("Change password error:", error);

        return res.status(500).json({
            message: "Failed to change password"
        });

    }

});

// ==========================
// START SERVER
// ==========================
console.log("PUT /profile ROUTE REGISTERED");

async function startServer() {

    try {

        await client.connect();
        await cart.createIndex(
            { userId: 1, productId: 1 },
            {
                unique: true,
                partialFilterExpression: {
                    userId: { $type: "string" }
                }
            }
        );
        await orders.createIndex(
            { userId: 1, checkoutRequestId: 1 },
            {
                unique: true,
                partialFilterExpression: {
                    checkoutRequestId: { $type: "string" }
                }
            }
        );

        console.log("MongoDB connected");

        app.listen(3000, () => {

            console.log("Server is running on port 3000");

            console.log("ADDRESS ROUTES LOADED");

        });

    } catch (error) {

        console.error("Server startup failed:", error);

    }

}

startServer();
