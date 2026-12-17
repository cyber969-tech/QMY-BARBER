require("dotenv").config({ quiet: true });

const express = require("express");
const path = require("path");
const fs = require("fs");
const { randomInt } = require("node:crypto");
const multer = require("multer");
const session = require("express-session");
const createEmailTransport = require("./email-transport");

const {
    Bot
} = require("node-telegram-bot-api");

const {
    fromPath,
    run
} = require("node-telegram-bot-api/node");

const db = require("./database");

async function start() {
await db.ready;

const app = express();

const PORT = process.env.PORT || 3000;
const isProduction = process.env.NODE_ENV === "production";
if (isProduction) app.set("trust proxy", 1);


// =====================================================
// EMAIL
// =====================================================

const transporter = createEmailTransport();


// =====================================================
// TELEGRAM BOT
// =====================================================

let telegramBot = null;

const telegramChatId =
    process.env.TELEGRAM_ADMIN_CHAT_ID;


if (
    process.env.TELEGRAM_BOT_TOKEN &&
    telegramChatId
) {

    telegramBot =
        new Bot(
            process.env.TELEGRAM_BOT_TOKEN
        );

    console.log(
        "Telegram bot connected."
    );

} else {

    console.log(
        "Telegram bot belum dikonfigurasi."
    );

}


// =====================================================
// TELEGRAM REJECTION MEMORY
// =====================================================

const telegramPendingRejects =
    new Map();


// =====================================================
// TELEGRAM APPROVE / REJECT BUTTON
// =====================================================

function getTelegramButtons(
    bookingId
) {

    return {

        inline_keyboard: [

            [

                {

                    text:
                        "✅ APPROVE",

                    callback_data:
                        `APPROVE:${bookingId}`

                },

                {

                    text:
                        "❌ REJECT",

                    callback_data:
                        `REJECT:${bookingId}`

                }

            ]

        ]

    };

}


// =====================================================
// SEND APPROVED EMAIL
// =====================================================

async function sendApprovedEmail(
    booking
) {

    await transporter.sendMail({

        to:
            booking.email,

        subject:
            "QMYY BARBER - BOOKING CONFIRMED ✅",

        html: `

            <div style="
                font-family:Arial,sans-serif;
                background:#111;
                color:#fff;
                padding:30px;
                max-width:650px;
                margin:auto;
                border-radius:12px;
            ">

                <h1 style="
                    color:#d4af37;
                ">
                    QMYY BARBER
                </h1>

                <p style="
                    color:#aaa;
                ">
                    Sharp Look. Fresh Confidence.
                </p>

                <hr style="
                    border:0;
                    border-top:1px solid #333;
                ">

                <h2 style="
                    color:#4ade80;
                ">
                    BOOKING CONFIRMED ✅
                </h2>

                <p>
                    Hi <strong>
                        ${booking.full_name}
                    </strong>,
                </p>

                <p>
                    Your booking has been approved.
                    Thank you for choosing QMYY BARBER.
                </p>

                <div style="
                    background:#1b1b1b;
                    padding:20px;
                    border-radius:10px;
                    line-height:1.8;
                ">

                    <strong>
                        Booking ID:
                    </strong>
                    ${booking.booking_id}
                    <br>

                    <strong>
                        Service:
                    </strong>
                    ${booking.service}
                    <br>

                    <strong>
                        Barber:
                    </strong>
                    ${booking.barber}
                    <br>

                    <strong>
                        Date:
                    </strong>
                    ${booking.booking_date}
                    <br>

                    <strong>
                        Time:
                    </strong>
                    ${booking.booking_time}
                    <br>

                    <strong>
                        Amount:
                    </strong>
                    RM ${Number(
                        booking.amount
                    ).toFixed(2)}

                </div>

                <p style="
                    margin-top:25px;
                    color:#aaa;
                ">
                    Sila simpan email ini sebagai
                    bukti pengesahan booking anda.
                </p>

            </div>

        `

    });

}


// =====================================================
// SEND REJECTED EMAIL
// =====================================================

async function sendRejectedEmail(
    booking,
    reason
) {

    await transporter.sendMail({

        to:
            booking.email,

        subject:
            "QMYY BARBER - BOOKING REJECTED ❌",

        html: `

            <div style="
                font-family:Arial,sans-serif;
                background:#111;
                color:#fff;
                padding:30px;
                max-width:650px;
                margin:auto;
                border-radius:12px;
            ">

                <h1 style="
                    color:#d4af37;
                ">
                    QMYY BARBER
                </h1>

                <p style="
                    color:#aaa;
                ">
                    Sharp Look. Fresh Confidence.
                </p>

                <hr style="
                    border:0;
                    border-top:1px solid #333;
                ">

                <h2 style="
                    color:#f87171;
                ">
                    BOOKING REJECTED ❌
                </h2>

                <p>
                    Hi <strong>
                        ${booking.full_name}
                    </strong>,
                </p>

                <p>
                    Dukacita dimaklumkan bahawa
                    booking anda telah ditolak.
                </p>

                <div style="
                    background:#1b1b1b;
                    padding:20px;
                    border-radius:10px;
                    line-height:1.8;
                ">

                    <strong>
                        Booking ID:
                    </strong>
                    ${booking.booking_id}
                    <br>

                    <strong>
                        Service:
                    </strong>
                    ${booking.service}
                    <br>

                    <strong>
                        Barber:
                    </strong>
                    ${booking.barber}
                    <br>

                    <strong>
                        Date:
                    </strong>
                    ${booking.booking_date}
                    <br>

                    <strong>
                        Time:
                    </strong>
                    ${booking.booking_time}
                    <br>

                    <strong>
                        Amount:
                    </strong>
                    RM ${Number(
                        booking.amount
                    ).toFixed(2)}
                    <br>

                    <strong>
                        Reason:
                    </strong>
                    ${reason}

                </div>

                <p style="
                    margin-top:25px;
                    color:#aaa;
                ">
                    Sila hubungi QMYY BARBER jika
                    anda memerlukan maklumat lanjut.
                </p>

            </div>

        `

    });

}


// =====================================================
// TELEGRAM - SEND RECEIPT
// =====================================================

async function sendTelegramReceiptNotification(
    booking,
    receiptFilePath
) {

    if (
        !telegramBot ||
        !telegramChatId
    ) {

        console.log(
            "Telegram notification skipped."
        );

        return;

    }


    const extension =
        path.extname(
            receiptFilePath
        ).toLowerCase();


    const caption =

        "🔔 QMYY BARBER - NEW PAYMENT RECEIPT\n\n" +

        "Booking ID: " +
        booking.booking_id +
        "\n" +

        "Customer: " +
        booking.full_name +
        "\n" +

        "Phone: " +
        booking.phone +
        "\n" +

        "Service: " +
        booking.service +
        "\n" +

        "Barber: " +
        booking.barber +
        "\n" +

        "Date: " +
        booking.booking_date +
        "\n" +

        "Time: " +
        booking.booking_time +
        "\n" +

        "Amount: RM " +
        Number(
            booking.amount
        ).toFixed(2) +
        "\n\n" +

        "💳 Payment receipt telah diterima.\n" +
        "👇 Pilih tindakan di bawah.";


    const buttons =
        getTelegramButtons(
            booking.booking_id
        );


    try {

        // =========================================
        // IMAGE
        // =========================================

        if (

            extension === ".jpg" ||
            extension === ".jpeg" ||
            extension === ".png"

        ) {

            await telegramBot.api.sendPhoto({

                chat_id:
                    telegramChatId,

                photo:
                    await fromPath(
                        receiptFilePath
                    ),

                caption:
                    caption,

                reply_markup:
                    buttons

            });

        }


        // =========================================
        // PDF
        // =========================================

        else if (
            extension === ".pdf"
        ) {

            await telegramBot.api.sendDocument({

                chat_id:
                    telegramChatId,

                document:
                    await fromPath(
                        receiptFilePath
                    ),

                caption:
                    caption,

                reply_markup:
                    buttons

            });

        }


        console.log(
            "Telegram receipt notification berjaya."
        );


    } catch (
        error
    ) {

        console.error(
            "TELEGRAM RECEIPT ERROR:",
            error
        );

    }

}


// =====================================================
// TELEGRAM BUTTON HANDLER
// =====================================================

if (
    telegramBot
) {

    telegramBot.on(
        "callback_query",
        async (
            ctx
        ) => {

            try {

                const data =
                    ctx.callbackQuery?.data;


                const chatId =
                    String(
                        ctx.callbackQuery?.message?.chat?.id ||
                        ""
                    );


                // =====================================
                // SECURITY
                // =====================================

                if (
                    chatId !==
                    String(
                        telegramChatId
                    )
                ) {

                    await ctx.answerCallbackQuery({

                        text:
                            "❌ Anda tidak dibenarkan.",

                        show_alert:
                            true

                    });

                    return;

                }


                if (
                    !data
                ) {

                    return;

                }


                const parts =
                    data.split(":");


                const action =
                    parts[0];


                const bookingId =
                    parts.slice(
                        1
                    ).join(":");


                if (
                    !bookingId
                ) {

                    return;

                }


                const booking =
                    await db.prepare(`

                        SELECT *
                        FROM bookings
                        WHERE booking_id = ?

                    `).get(
                        bookingId
                    );


                if (
                    !booking
                ) {

                    await ctx.answerCallbackQuery({

                        text:
                            "Booking tidak dijumpai.",

                        show_alert:
                            true

                    });

                    return;

                }


                // =====================================
                // APPROVE
                // =====================================

                if (
                    action ===
                    "APPROVE"
                ) {

                    if (
                        booking.status !==
                        "PENDING"
                    ) {

                        await ctx.answerCallbackQuery({

                            text:
                                `Booking sudah ${booking.status}.`,

                            show_alert:
                                true

                        });

                        return;

                    }


                    await db.prepare(`

                        UPDATE bookings

                        SET

                            status =
                                'APPROVED',

                            rejection_reason =
                                NULL,

                            updated_at =
                                CURRENT_TIMESTAMP

                        WHERE booking_id = ?

                    `).run(
                        bookingId
                    );


                    let emailSent =
                        false;


                    try {

                        await sendApprovedEmail(
                            booking
                        );

                        emailSent =
                            true;

                    } catch (
                        emailError
                    ) {

                        console.error(
                            "TELEGRAM APPROVE EMAIL ERROR:",
                            emailError
                        );

                    }


                    await ctx.answerCallbackQuery({

                        text:
                            "✅ Booking APPROVED."

                    });


                    await ctx.api.sendMessage({

                        chat_id:
                            telegramChatId,

                        text:

                            "✅ BOOKING APPROVED\n\n" +

                            "Booking ID: " +
                            booking.booking_id +
                            "\n" +

                            "Customer: " +
                            booking.full_name +
                            "\n\n" +

                            (
                                emailSent
                                    ? "📧 Email customer: SENT"
                                    : "⚠️ Email customer: FAILED"
                            )

                    });


                    return;

                }


                // =====================================
                // REJECT
                // =====================================

                if (
                    action ===
                    "REJECT"
                ) {

                    if (
                        booking.status !==
                        "PENDING"
                    ) {

                        await ctx.answerCallbackQuery({

                            text:
                                `Booking sudah ${booking.status}.`,

                            show_alert:
                                true

                        });

                        return;

                    }


                    await ctx.answerCallbackQuery({

                        text:
                            "Sila masukkan sebab rejection."

                    });


                    const question =
                        await ctx.api.sendMessage({

                            chat_id:
                                telegramChatId,

                            text:

                                "❌ REJECT BOOKING\n\n" +

                                "Booking ID: " +
                                booking.booking_id +
                                "\n" +

                                "Customer: " +
                                booking.full_name +
                                "\n\n" +

                                "Sila REPLY mesej ini dengan SEBAB REJECTION.",

                            reply_markup: {

                                force_reply:
                                    true

                            }

                        });


                    telegramPendingRejects.set(

                        String(
                            question.message_id
                        ),

                        booking.booking_id

                    );


                    return;

                }


            } catch (
                error
            ) {

                console.error(
                    "TELEGRAM BUTTON ERROR:",
                    error
                );

            }

        }
    );


    // =================================================
    // TELEGRAM MESSAGE HANDLER
    // =================================================

    telegramBot.on(
        "message",
        async (
            ctx
        ) => {

            try {

                const chatId =
                    String(
                        ctx.chat?.id ||
                        ""
                    );


                // Hanya admin

                if (
                    chatId !==
                    String(
                        telegramChatId
                    )
                ) {

                    return;

                }


                const replyTo =
                    ctx.message
                        ?.reply_to_message
                        ?.message_id;


                if (
                    !replyTo
                ) {

                    return;

                }


                const bookingId =
                    telegramPendingRejects.get(
                        String(
                            replyTo
                        )
                    );


                if (
                    !bookingId
                ) {

                    return;

                }


                const reason =
                    String(
                        ctx.message.text ||
                        ""
                    ).trim();


                if (
                    !reason
                ) {

                    await ctx.api.sendMessage({

                        chat_id:
                            telegramChatId,

                        text:
                            "⚠️ Sila masukkan sebab rejection."

                    });

                    return;

                }


                const booking =
                    await db.prepare(`

                        SELECT *
                        FROM bookings
                        WHERE booking_id = ?

                    `).get(
                        bookingId
                    );


                if (
                    !booking
                ) {

                    telegramPendingRejects.delete(
                        String(
                            replyTo
                        )
                    );

                    return;

                }


                if (
                    booking.status !==
                    "PENDING"
                ) {

                    telegramPendingRejects.delete(
                        String(
                            replyTo
                        )
                    );

                    await ctx.api.sendMessage({

                        chat_id:
                            telegramChatId,

                        text:
                            `⚠️ Booking ${bookingId} sudah ${booking.status}.`

                    });

                    return;

                }


                // =====================================
                // UPDATE DATABASE
                // =====================================

                await db.prepare(`

                    UPDATE bookings

                    SET

                        status =
                            'REJECTED',

                        rejection_reason = ?,

                        updated_at =
                            CURRENT_TIMESTAMP

                    WHERE booking_id = ?

                `).run(

                    reason,

                    bookingId

                );


                // =====================================
                // SEND CUSTOMER EMAIL
                // =====================================

                let emailSent =
                    false;


                try {

                    await sendRejectedEmail(

                        booking,

                        reason

                    );

                    emailSent =
                        true;

                } catch (
                    emailError
                ) {

                    console.error(
                        "TELEGRAM REJECT EMAIL ERROR:",
                        emailError
                    );

                }


                telegramPendingRejects.delete(
                    String(
                        replyTo
                    )
                );


                await ctx.api.sendMessage({

                    chat_id:
                        telegramChatId,

                    text:

                        "❌ BOOKING REJECTED\n\n" +

                        "Booking ID: " +
                        booking.booking_id +
                        "\n" +

                        "Customer: " +
                        booking.full_name +
                        "\n" +

                        "Reason: " +
                        reason +
                        "\n\n" +

                        (
                            emailSent
                                ? "📧 Email customer: SENT"
                                : "⚠️ Email customer: FAILED"
                        )

                });


            } catch (
                error
            ) {

                console.error(
                    "TELEGRAM REJECTION ERROR:",
                    error
                );

            }

        }
    );


    // =================================================
    // START TELEGRAM POLLING
    // =================================================

    run(
        telegramBot,
        {
            exitOnError:
                false
        }
    ).catch(
        (
            error
        ) => {

            console.error(
                "TELEGRAM POLLING ERROR:",
                error
            );

        }
    );

}


// =====================================================
// ADMIN LOGIN SETTINGS
// =====================================================

const ADMIN_EMAIL =
    process.env.ADMIN_EMAIL;

const ADMIN_PASSWORD =
    process.env.ADMIN_PASSWORD;

const SESSION_SECRET =
    process.env.SESSION_SECRET;

if (!ADMIN_EMAIL || !ADMIN_PASSWORD || !SESSION_SECRET) {
    throw new Error("Jalankan npm run setup dahulu untuk menyediakan akaun admin ujian.");
}


// =====================================================
// UPLOAD FOLDER
// =====================================================

const dataDir = process.env.QMYY_DATA_DIR || __dirname;
const uploadsDir =
    path.join(
        dataDir,
        "uploads"
    );
const uploadStagingDir = db.isPostgres ? path.join(dataDir, "upload-staging") : uploadsDir;
if (db.isPostgres) fs.mkdirSync(uploadStagingDir, { recursive: true });


if (
    !fs.existsSync(
        uploadsDir
    )
) {

    fs.mkdirSync(
        uploadsDir,
        {
            recursive:
                true
        }
    );

}


// =====================================================
// MULTER
// =====================================================

const storage =
    multer.diskStorage({

        destination:
            function (
                req,
                file,
                cb
            ) {

                cb(
                    null,
                    uploadStagingDir
                );

            },


        filename:
            function (
                req,
                file,
                cb
            ) {

                const bookingId =
                    req.params.bookingId ||
                    "booking";


                const extension =
                    path.extname(
                        file.originalname
                    );


                const filename =
                    `${bookingId}-${Date.now()}${extension.toLowerCase()}`;


                cb(
                    null,
                    filename
                );

            }

    });


const upload =
    multer({

        storage:
            storage,

        limits: {

            fileSize:
                (db.isPostgres ? 5 : 10) *
                1024 *
                1024

        },


        fileFilter:
            function (
                req,
                file,
                cb
            ) {

                const allowedTypes = [

                    "image/jpeg",
                    "image/png",
                    "image/jpg",
                    "application/pdf"

                ];


                if (
                    allowedTypes.includes(
                        file.mimetype
                    )
                ) {

                    cb(
                        null,
                        true
                    );

                } else {

                    cb(
                        new Error(
                            "Hanya JPG, PNG atau PDF dibenarkan."
                        )
                    );

                }

            }

    });


// =====================================================
// MIDDLEWARE
// =====================================================

app.use(
    express.json()
);

app.use(
    express.urlencoded({
        extended:
            true
    })
);


// =====================================================
// SESSION
// =====================================================

app.use(
    session({

        secret:
            SESSION_SECRET,

        resave:
            false,

        saveUninitialized:
            false,

        cookie: {
            secure: isProduction,
            sameSite: "lax",

            httpOnly:
                true,

            maxAge:
                1000 *
                60 *
                60 *
                8

        }

    })
);


// =====================================================
// ADMIN AUTH
// =====================================================

function requireAdmin(
    req,
    res,
    next
) {

    if (
        req.session &&
        req.session.isAdmin === true
    ) {

        return next();

    }


    if (
        req.path.startsWith(
            "/api/"
        )
    ) {

        return res.status(
            401
        ).json({

            success:
                false,

            message:
                "Admin login diperlukan."

        });

    }


    return res.redirect(
        "/admin-login.html"
    );

}


const requireAdminPin = require("./admin-pin")(path.join(dataDir, ".env.admin-pin.json"));
// Send only a refresh signal. Booking details still require a fresh admin session.
const dashboards = new Set();
app.get("/api/admin/booking-events", requireAdmin, (req, res) => {
    res.set({
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-store, no-transform",
        "X-Accel-Buffering": "no"
    });
    res.write("retry: 5000\n\n");
    dashboards.add(res);
    const heartbeat = setInterval(() => res.write(": ping\n\n"), 20000);
    const renew = setTimeout(() => res.end(), 300000);
    res.on("close", () => {
        clearInterval(heartbeat);
        clearTimeout(renew);
        dashboards.delete(res);
    });
});
function notifyDashboards() {
    for (const dashboard of dashboards) dashboard.write("data: refresh\n\n");
}
const barberDays = await require("./barber-days")(app, db, requireAdmin, requireAdminPin);
const receiptStorage = require("./receipt-storage")(uploadsDir, db.isPostgres);
const adminSales = await require("./admin-sales")(app, { db, requireAdmin, requireAdminPin });
require("./admin-backup")(app, db, requireAdmin, requireAdminPin);
require("./admin-email-campaigns")(app, requireAdmin, transporter, requireAdminPin);
const receiptTools = await require("./booking-receipts")(app, { db, receiptStorage, requireAdmin, checkedInAt: adminSales.checkedInAt });
require("./admin-data-reset")(app, {
    db, uploadsDir, receiptStorage, requireAdmin, requireAdminPin,
    backupsDir: path.join(dataDir, "data-reset-backups"),
});



// =====================================================
// ADMIN PAGE
// =====================================================

app.get(
    "/admin.html",
    requireAdmin,
    (
        req,
        res
    ) => {

        res.sendFile("admin.html", { root: path.join(__dirname, "public") });

    }
);


// =====================================================
// ADMIN LOGIN
// =====================================================

app.post(
    "/api/admin/login",
    (
        req,
        res
    ) => {

        try {

            const {
                email,
                password
            } = req.body;


            if (
                !email ||
                !password
            ) {

                return res.status(
                    400
                ).json({

                    success:
                        false,

                    message:
                        "Sila masukkan email dan password."

                });

            }


            if (

                email
                    .trim()
                    .toLowerCase() !==
                    ADMIN_EMAIL.toLowerCase() ||

                password !==
                    ADMIN_PASSWORD

            ) {

                return res.status(
                    401
                ).json({

                    success:
                        false,

                    message:
                        "Email atau password salah."

                });

            }


            req.session.isAdmin =
                true;

            req.session.adminEmail =
                ADMIN_EMAIL;


            return res.json({

                success:
                    true,

                message:
                    "Admin login berjaya.",

                admin: {

                    email:
                        ADMIN_EMAIL

                }

            });


        } catch (
            error
        ) {

            console.error(
                "ADMIN LOGIN ERROR:",
                error
            );


            return res.status(
                500
            ).json({

                success:
                    false,

                message:
                    "Login gagal."

            });

        }

    }
);


// =====================================================
// CHECK ADMIN
// =====================================================

app.get(
    "/api/admin/me",
    (
        req,
        res
    ) => {

        if (
            req.session &&
            req.session.isAdmin === true
        ) {

            return res.json({

                success:
                    true,

                loggedIn:
                    true,

                admin: {

                    email:
                        req.session.adminEmail

                }

            });

        }


        return res.status(
            401
        ).json({

            success:
                false,

            loggedIn:
                false

        });

    }
);


// =====================================================
// ADMIN LOGOUT
// =====================================================

app.post(
    "/api/admin/logout",
    (
        req,
        res
    ) => {

        req.session.destroy(
            function (
                error
            ) {

                if (
                    error
                ) {

                    console.error(
                        "LOGOUT ERROR:",
                        error
                    );


                    return res.status(
                        500
                    ).json({

                        success:
                            false,

                        message:
                            "Logout gagal."

                    });

                }


                res.clearCookie(
                    "connect.sid"
                );


                return res.json({

                    success:
                        true,

                    message:
                        "Logout berjaya."

                });

            }
        );

    }
);


// =====================================================
// PUBLIC WEBSITE
// =====================================================

app.get("/", (req, res) => {
    res.sendFile(
        path.join(
            __dirname,
            "public",
            "index.html"
        )
    );
});

app.use(
    express.static(
        path.join(
            __dirname,
            "public"
        )
    )
);


// =====================================================
// UPLOADS
// =====================================================

if (db.isPostgres) {
    app.get("/uploads/payment-qr.png", async (_req, res) => {
        const qr = await receiptStorage.load("payment-qr.png", true, 1024 * 1024);
        if (!qr) return res.sendStatus(404);
        return res.type("png").send(qr.bytes);
    });
    app.get(/^\/uploads\/(QB-[\w.-]+)$/i, requireAdmin, async (req, res) => {
        const proof = await receiptStorage.load(req.params[0], true, 5 * 1024 * 1024);
        if (!proof) return res.sendStatus(404);
        res.set("Cache-Control", "private, no-store");
        res.set("X-Content-Type-Options", "nosniff");
        const extension = path.extname(proof.filename).toLowerCase();
        return res.type([".png", ".jpeg", ".jpg", ".webp", ".pdf"].includes(extension) ? extension : "application/octet-stream").send(proof.bytes);
    });
}

app.use(
    "/uploads",
    express.static(uploadsDir),
    express.static(path.join(__dirname, "uploads"))
);


// =====================================================
// TEST DATABASE
// =====================================================

app.get(
    "/api/test",
    async (
        req,
        res
    ) => {

        try {

            const result =
                await db.prepare(`

                    SELECT COUNT(*) AS total
                    FROM bookings

                `).get();


            res.json({

                success:
                    true,

                message:
                    "QMYY BARBER API connected.",

                totalBookings:
                    result.total

            });


        } catch (
            error
        ) {

            console.error(
                "DATABASE TEST ERROR:",
                error
            );


            res.status(
                500
            ).json({

                success:
                    false,

                message:
                    "Database error."

            });

        }

    }
);


// =====================================================
// TEST EMAIL
// =====================================================

app.get(
    "/api/test-email",
    requireAdmin,
    async (
        req,
        res
    ) => {

        try {

            await transporter.sendMail({

                to:
                    transporter.testRecipient,

                subject:
                    "QMYY BARBER - Test Email",

                html: `

                    <div style="
                        font-family:Arial,sans-serif;
                        background:#111;
                        color:#fff;
                        padding:30px;
                        max-width:600px;
                        margin:auto;
                    ">

                        <h1 style="
                            color:#d4af37;
                        ">
                            QMYY BARBER
                        </h1>

                        <h2>
                            Email System Berjaya ✅
                        </h2>

                        <p>
                            Ini adalah test email daripada
                            sistem booking QMYY BARBER.
                        </p>

                        <p style="
                            color:#aaa;
                        ">
                            Sistem berjaya menghantar e-mel ujian.
                        </p>

                    </div>

                `

            });


            return res.json({

                success:
                    true,

                message:
                    "Test email berjaya dihantar."

            });


        } catch (
            error
        ) {

            console.error(
                "TEST EMAIL ERROR:",
                error
            );


            return res.status(
                500
            ).json({

                success:
                    false,

                message:
                    "Gagal hantar test email.",

                error:
                    error.message

            });

        }

    }
);


// =====================================================
// GET ALL BOOKINGS
// =====================================================

app.get(
    "/api/bookings",
    requireAdmin,
    async (
        req,
        res
    ) => {

        try {

            const bookings =
                await db.prepare(`

                    SELECT bookings.*, booking_sales.checked_in_at
                    FROM bookings LEFT JOIN booking_sales USING (booking_id)
                    ORDER BY
                        booking_date ASC,
                        booking_time ASC,
                        created_at DESC

                `).all();


            res.json({

                success:
                    true,

                bookings

            });


        } catch (
            error
        ) {

            console.error(
                "GET BOOKINGS ERROR:",
                error
            );


            res.status(
                500
            ).json({

                success:
                    false,

                message:
                    "Gagal mendapatkan senarai booking."

            });

        }

    }
);


// =====================================================
// CREATE BOOKING
// =====================================================

app.post(
    "/api/bookings",
    async (
        req,
        res
    ) => {

        try {

            const {

                full_name,
                phone,
                email,
                service,
                barber,
                booking_date,
                booking_time,
                amount

            } = req.body;


            if (

                !full_name ||
                !phone ||
                !email ||
                !service ||
                !barber ||
                !booking_date ||
                !booking_time ||
                amount === undefined

            ) {

                return res.status(
                    400
                ).json({

                    success:
                        false,

                    message:
                        "Sila lengkapkan semua maklumat booking."

                });

            }


            const now =
                new Date();


            const datePart =

                now
                    .getFullYear()
                    .toString() +

                String(
                    now.getMonth() + 1
                ).padStart(
                    2,
                    "0"
                ) +

                String(
                    now.getDate()
                ).padStart(
                    2,
                    "0"
                );


            if (!barberDays.valid(barber, booking_date)) {
                return res.status(400).json({ success: false, message: "Invalid barber or date." });
            }
            const bookingIdInUse = db.prepare(`
                SELECT 1 FROM bookings WHERE booking_id = ?
                UNION ALL
                SELECT 1 FROM booking_sales WHERE booking_id = ?
                LIMIT 1
            `);
            let bookingId;
            for (let attempt = 0; attempt < 25; attempt++) {
                const candidate = `QB-${datePart}-${randomInt(1000, 10000)}`;
                if (!await bookingIdInUse.get(candidate, candidate)) {
                    bookingId = candidate;
                    break;
                }
            }
            if (!bookingId) return res.status(503).json({ success: false, message: "Booking ID unavailable. Please try again." });

// =====================================================
// CHECK DOUBLE BOOKING
// =====================================================

const existingBooking =
    await db.prepare(`

        SELECT booking_id

        FROM bookings

        WHERE barber = ?

        AND booking_date = ?

        AND booking_time = ?

        AND status IN (
            'PENDING',
            'APPROVED'
        )

        AND (
            archived IS NULL
            OR archived = 0
        )

        LIMIT 1

    `).get(

        barber,
        booking_date,
        booking_time

    );


if (
    existingBooking
) {

    return res.status(
        409
    ).json({

        success:
            false,

        message:
            "Slot ini sudah ditempah oleh pelanggan lain. Sila pilih masa lain."

    });

}


            const statement =
                db.prepare(`

                    INSERT INTO bookings (

                        booking_id,
                        full_name,
                        phone,
                        email,
                        service,
                        barber,
                        booking_date,
                        booking_time,
                        amount,
                        status,
                        archived

                    )

                    VALUES (

                        @booking_id,
                        @full_name,
                        @phone,
                        @email,
                        @service,
                        @barber,
                        @booking_date,
                        @booking_time,
                        @amount,
                        'PENDING',
                        0

                    )

                `);


            const createBooking = db.transaction(async () => {
                if (await barberDays.isOff(barber, booking_date)) return null;
                await statement.run({

                    booking_id:
                        bookingId,

                    full_name:
                        full_name,

                    phone:
                        phone,

                    email:
                        email,

                    service:
                        service,

                    barber:
                        barber,

                    booking_date:
                        booking_date,

                    booking_time:
                        booking_time,

                    amount:
                        Number(
                            amount
                        )

                });


                return receiptTools.createAccess(bookingId);
            });
            const token = await createBooking();
            if (!token) return res.status(409).json({
                success: false, message: "Barber cuti pada tarikh ini. Sila pilih barber atau tarikh lain."
            });
            receiptTools.setAccessCookie(req, res, bookingId, token);
            notifyDashboards();

            return res.status(
                201
            ).json({

                success:
                    true,

                message:
                    "Booking berjaya dibuat.",

                booking: {

                    booking_id:
                        bookingId,

                    full_name:
                        full_name,

                    phone:
                        phone,

                    email:
                        email,

                    service:
                        service,

                    barber:
                        barber,

                    booking_date:
                        booking_date,

                    booking_time:
                        booking_time,

                    amount:
                        Number(
                            amount
                        ),

                    status:
                        "PENDING",

                    archived:
                        0

                }

            });


        } catch (
            error
        ) {

            console.error(
                "CREATE BOOKING ERROR:",
                error
            );


            res.status(
                500
            ).json({

                success:
                    false,

                message:
                    "Booking gagal disimpan."

            });

        }

    }
);

// =====================================================
// GET BOOKED TIME SLOTS
// =====================================================

app.get(
    "/api/bookings/availability",
    async (
        req,
        res
    ) => {

        try {

            const {
                barber,
                booking_date
            } = req.query;


            if (
                !barber ||
                !booking_date
            ) {

                return res.status(
                    400
                ).json({

                    success:
                        false,

                    message:
                        "Barber dan tarikh diperlukan."

                });

            }


            const bookings =
                await db.prepare(`

                    SELECT
                        booking_time

                    FROM bookings

                    WHERE barber = ?

                    AND booking_date = ?

                    AND status IN (
                        'PENDING',
                        'APPROVED'
                    )

                    AND (
                        archived IS NULL
                        OR archived = 0
                    )

                    ORDER BY
                        booking_time ASC

                `).all(
                    barber,
                    booking_date
                );


            const bookedTimes =
                bookings.map(
                    booking =>
                        booking.booking_time
                );


            return res.json({

                success:
                    true,

                barber:
                    barber,

                booking_date:
                    booking_date,

                off: await barberDays.isOff(barber, booking_date),
                bookedTimes:
                    bookedTimes

            });


        } catch (
            error
        ) {

            console.error(
                "AVAILABILITY ERROR:",
                error
            );


            return res.status(
                500
            ).json({

                success:
                    false,

                message:
                    "Gagal mendapatkan slot booking."

            });

        }

    }
);

// =====================================================
// GET BOOKING BY ID
// =====================================================

app.get(
    "/api/bookings/:bookingId",
    async (
        req,
        res
    ) => {

        try {

            const booking =
                await db.prepare(`

                    SELECT *
                    FROM bookings
                    WHERE booking_id = ?

                `).get(
                    req.params.bookingId
                );


            if (
                !booking
            ) {

                return res.status(
                    404
                ).json({

                    success:
                        false,

                    message:
                        "Booking tidak dijumpai."

                });

            }


            res.json({

                success:
                    true,

                booking

            });


        } catch (
            error
        ) {

            console.error(
                "GET BOOKING ERROR:",
                error
            );


            res.status(
                500
            ).json({

                success:
                    false,

                message:
                    "Database error."

            });

        }

    }
);


// =====================================================
// UPLOAD PAYMENT RECEIPT
// =====================================================

app.post(
    "/api/bookings/:bookingId/receipt",
    async (req, res, next) => {
        if (db.isPostgres && !await receiptTools.authorized(req, req.params.bookingId)) return res.sendStatus(404);
        next();
    },
    upload.single(
        "receipt"
    ),
    async (
        req,
        res
    ) => {

        let uploadedFile;
        let saved = false;
        try {

            const bookingId =
                req.params.bookingId;


            const booking =
                await db.prepare(`

                    SELECT *
                    FROM bookings
                    WHERE booking_id = ?

                `).get(
                    bookingId
                );


            if (
                !booking
            ) {

                if (
                    req.file
                ) {

                    fs.unlinkSync(
                        req.file.path
                    );

                }


                return res.status(
                    404
                ).json({

                    success:
                        false,

                    message:
                        "Booking tidak dijumpai."

                });

            }


            if (
                !req.file
            ) {

                return res.status(
                    400
                ).json({

                    success:
                        false,

                    message:
                        "Sila upload resit pembayaran."

                });

            }


            const receiptPath =
                `/uploads/${req.file.filename}`;


            if (db.isPostgres) {
                await receiptStorage.put(req.file.filename, await fs.promises.readFile(req.file.path), req.file.mimetype);
                uploadedFile = req.file.filename;
            }

            const change = await db.prepare(`

                UPDATE bookings

                SET

                    receipt_filename = ?,

                    receipt_path = ?,

                    receipt_uploaded_at =
                        CURRENT_TIMESTAMP,

                    updated_at =
                        CURRENT_TIMESTAMP

                WHERE booking_id = ?

            `).run(

                req.file.filename,

                receiptPath,

                bookingId

            );


            if (!change.changes) throw new Error("Booking no longer exists.");
            saved = true;
            notifyDashboards();

            // =========================================
            // TELEGRAM
            // =========================================

            try {

                const updatedBooking =
                    await db.prepare(`

                        SELECT *
                        FROM bookings
                        WHERE booking_id = ?

                    `).get(
                        bookingId
                    );


                await sendTelegramReceiptNotification(

                    updatedBooking,

                    req.file.path

                );


            } catch (
                telegramError
            ) {

                console.error(
                    "TELEGRAM NOTIFICATION ERROR:",
                    telegramError
                );

            }


            return res.json({

                success:
                    true,

                message:
                    "Resit berjaya dimuat naik.",

                booking_id:
                    bookingId,

                receipt: {

                    filename:
                        req.file.filename,

                    path:
                        receiptPath,

                    uploaded_at:
                        new Date().toISOString()

                }

            });


        } catch (
            error
        ) {

            console.error(
                "UPLOAD RECEIPT ERROR:",
                error
            );


            if (
                req.file
            ) {

                try {

                    if (
                        fs.existsSync(
                            req.file.path
                        )
                    ) {

                        fs.unlinkSync(
                            req.file.path
                        );

                    }

                } catch (
                    deleteError
                ) {

                    console.error(
                        "DELETE FILE ERROR:",
                        deleteError
                    );

                }

            }


            res.status(
                500
            ).json({

                success:
                    false,

                message:
                    "Gagal menyimpan resit."

            });

        } finally {
            if (uploadedFile && !saved) {
                await receiptStorage.remove(uploadedFile).catch(error => console.error(error.message));
            }
            if (db.isPostgres && req.file) {
                await fs.promises.rm(req.file.path, { force: true }).catch(error => console.error(error.code));
            }
        }

    }
);


// =====================================================
// UPDATE BOOKING STATUS - ADMIN WEBSITE
// =====================================================

app.patch(
    "/api/bookings/:bookingId/status",
    requireAdmin,
    requireAdminPin,
    async (
        req,
        res
    ) => {

        try {

            const {
                status,
                rejection_reason
            } = req.body;


            const allowedStatuses = [

                "PENDING",
                "APPROVED",
                "REJECTED",
                "CANCELLED"

            ];


            if (
                !allowedStatuses.includes(
                    status
                )
            ) {

                return res.status(
                    400
                ).json({

                    success:
                        false,

                    message:
                        "Status tidak sah."

                });

            }


            const booking =
                await db.prepare(`

                    SELECT *
                    FROM bookings
                    WHERE booking_id = ?

                `).get(
                    req.params.bookingId
                );


            if (
                !booking
            ) {

                return res.status(
                    404
                ).json({

                    success:
                        false,

                    message:
                        "Booking tidak dijumpai."

                });

            }


            if (String(booking.status).toUpperCase() === status) {
                return res.json({ success: true, status, unchanged: true });
            }
            if (status === "APPROVED" && (
                booking.status !== "PENDING" || booking.archived ||
                !await receiptTools.hasProof(booking)
            )) {
                return res.status(409).json({
                    success: false,
                    message: "Only an active pending booking with payment proof can be approved.",
                });
            }

            const change = await db.prepare(`

                UPDATE bookings

                SET

                    status = ?,

                    rejection_reason = ?,

                    updated_at =
                        CURRENT_TIMESTAMP

                WHERE booking_id = ? AND status = ?
                  AND (? <> 'APPROVED' OR (COALESCE(archived, 0) = 0 AND receipt_path IS ? AND receipt IS ?))
            `).run(

                status,

                rejection_reason ||
                    null,

                req.params.bookingId,
                booking.status,
                status,
                booking.receipt_path,
                booking.receipt
            );
            if (!change.changes) {
                return res.status(409).json({
                    success: false,
                    message: "This booking changed. Refresh and check the payment proof again.",
                });
            }


            let emailSent =
                false;

            let emailError =
                null;


            if (
                status === "APPROVED"
            ) {

                try {

                    await sendApprovedEmail(
                        booking
                    );

                    emailSent =
                        true;

                } catch (
                    mailError
                ) {

                    console.error(
                        "CUSTOMER APPROVE EMAIL ERROR:",
                        mailError
                    );

                    emailError =
                        mailError.message;

                }

            }


            if (
                status === "REJECTED"
            ) {

                try {

                    await sendRejectedEmail(

                        booking,

                        rejection_reason ||
                            "Tiada sebab dinyatakan."

                    );

                    emailSent =
                        true;

                } catch (
                    mailError
                ) {

                    console.error(
                        "CUSTOMER REJECT EMAIL ERROR:",
                        mailError
                    );

                    emailError =
                        mailError.message;

                }

            }


            return res.json({

                success:
                    true,

                message:
                    "Status booking berjaya dikemaskini.",

                booking_id:
                    req.params.bookingId,

                status:
                    status,

                email_sent:
                    emailSent,

                email_error:
                    emailError

            });


        } catch (
            error
        ) {

            console.error(
                "UPDATE STATUS ERROR:",
                error
            );


            return res.status(
                500
            ).json({

                success:
                    false,

                message:
                    "Gagal kemaskini status."

            });

        }

    }
);


// =====================================================
// ARCHIVE BOOKING
// =====================================================

app.patch(
    "/api/bookings/:bookingId/archive",
    requireAdmin,
    requireAdminPin,
    async (
        req,
        res
    ) => {

        try {

            const bookingId =
                req.params.bookingId;


            const booking =
                await db.prepare(`

                    SELECT *
                    FROM bookings
                    WHERE booking_id = ?

                `).get(
                    bookingId
                );


            if (
                !booking
            ) {

                return res.status(
                    404
                ).json({

                    success:
                        false,

                    message:
                        "Booking tidak dijumpai."

                });

            }


            if (
                booking.status ===
                "PENDING"
            ) {

                return res.status(
                    400
                ).json({

                    success:
                        false,

                    message:
                        "Booking PENDING tidak boleh di-archive."

                });

            }


            await db.prepare(`

                UPDATE bookings

                SET

                    archived =
                        1,

                    updated_at =
                        CURRENT_TIMESTAMP

                WHERE booking_id = ?

            `).run(
                bookingId
            );


            return res.json({

                success:
                    true,

                message:
                    "Booking berjaya di-archive.",

                booking_id:
                    bookingId,

                archived:
                    1

            });


        } catch (
            error
        ) {

            console.error(
                "ARCHIVE BOOKING ERROR:",
                error
            );


            return res.status(
                500
            ).json({

                success:
                    false,

                message:
                    "Gagal archive booking."

            });

        }

    }
);


// =====================================================
// RESTORE BOOKING
// =====================================================

app.patch(
    "/api/bookings/:bookingId/unarchive",
    requireAdmin,
    requireAdminPin,
    async (
        req,
        res
    ) => {

        try {

            const bookingId =
                req.params.bookingId;


            const result =
                await db.prepare(`

                    UPDATE bookings

                    SET

                        archived =
                            0,

                        updated_at =
                            CURRENT_TIMESTAMP

                    WHERE booking_id = ?

                `).run(
                    bookingId
                );


            if (
                result.changes ===
                0
            ) {

                return res.status(
                    404
                ).json({

                    success:
                        false,

                    message:
                        "Booking tidak dijumpai."

                });

            }


            return res.json({

                success:
                    true,

                message:
                    "Booking berjaya dipulihkan.",

                booking_id:
                    bookingId,

                archived:
                    0

            });


        } catch (
            error
        ) {

            console.error(
                "UNARCHIVE BOOKING ERROR:",
                error
            );


            return res.status(
                500
            ).json({

                success:
                    false,

                message:
                    "Gagal restore booking."

            });

        }

    }
);


// =====================================================
// CLEAR COMPLETED BOOKINGS
// =====================================================

app.patch(
    "/api/bookings/archive-completed",
    requireAdmin,
    requireAdminPin,
    async (
        req,
        res
    ) => {

        try {

            const result =
                await db.prepare(`

                    UPDATE bookings

                    SET

                        archived =
                            1,

                        updated_at =
                            CURRENT_TIMESTAMP

                    WHERE status IN (
                        'APPROVED',
                        'REJECTED',
                        'CANCELLED'
                    )

                    AND archived =
                        0

                `).run();


            return res.json({

                success:
                    true,

                message:
                    `${result.changes} completed booking berjaya di-archive.`,

                archived_count:
                    result.changes

            });


        } catch (
            error
        ) {

            console.error(
                "ARCHIVE COMPLETED ERROR:",
                error
            );


            return res.status(
                500
            ).json({

                success:
                    false,

                message:
                    "Gagal clear completed booking."

            });

        }

    }
);


// =====================================================
// DELETE PERMANENTLY
// =====================================================

app.delete(
    "/api/bookings/:bookingId/permanent",
    requireAdmin,
    requireAdminPin,
    async (
        req,
        res
    ) => {

        try {

            const bookingId =
                req.params.bookingId;


            const booking =
                await db.prepare(`

                    SELECT *
                    FROM bookings
                    WHERE booking_id = ?

                `).get(
                    bookingId
                );


            if (
                !booking
            ) {

                return res.status(
                    404
                ).json({

                    success:
                        false,

                    message:
                        "Booking tidak dijumpai."

                });

            }


            if (
                Number(
                    booking.archived ||
                    0
                ) !== 1
            ) {

                return res.status(
                    400
                ).json({

                    success:
                        false,

                    message:
                        "Booking mesti di-CLEAR/ARCHIVE dahulu sebelum DELETE PERMANENTLY."

                });

            }


            if (!db.isPostgres) {
            if (
                booking.receipt_path
            ) {

                try {

                    const receiptFilename =
                        path.basename(
                            booking.receipt_path
                        );


                    const receiptFile =
                        path.join(
                            uploadsDir,
                            receiptFilename
                        );


                    if (
                        fs.existsSync(
                            receiptFile
                        )
                    ) {

                        fs.unlinkSync(
                            receiptFile
                        );

                    }

                } catch (
                    fileError
                ) {

                    console.error(
                        "DELETE RECEIPT FILE ERROR:",
                        fileError
                    );

                }

            }


            }

            const result =
                await db.prepare(`

                    DELETE FROM bookings

                    WHERE booking_id = ?

                `).run(
                    bookingId
                );


            if (db.isPostgres && result.changes && booking.receipt_path) {
                await receiptStorage.remove(path.basename(booking.receipt_path)).catch(error => console.error(error.message));
            }

            if (
                result.changes ===
                0
            ) {

                return res.status(
                    404
                ).json({

                    success:
                        false,

                    message:
                        "Booking tidak dijumpai."

                });

            }


            return res.json({

                success:
                    true,

                message:
                    "Booking berjaya dipadam secara permanent.",

                booking_id:
                    bookingId

            });


        } catch (
            error
        ) {

            console.error(
                "PERMANENT DELETE ERROR:",
                error
            );


            return res.status(
                500
            ).json({

                success:
                    false,

                message:
                    "Gagal delete booking secara permanent."

            });

        }

    }
);


// =====================================================
// MULTER ERROR HANDLER
// =====================================================

app.use(
    (
        error,
        req,
        res,
        next
    ) => {

        console.error(
            "SERVER ERROR:",
            error
        );


        if (
            error instanceof
            multer.MulterError
        ) {

            return res.status(
                400
            ).json({

                success:
                    false,

                message:
                    `Upload error: ${error.message}`

            });

        }


        if (
            error &&
            error.message ===
            "Hanya JPG, PNG atau PDF dibenarkan."
        ) {

            return res.status(
                400
            ).json({

                success:
                    false,

                message:
                    error.message

            });

        }


        res.status(
            500
        ).json({

            success:
                false,

            message:
                "Server error."

        });

    }
);


// =====================================================
// START SERVER
// =====================================================

app.listen(
    PORT,
    process.env.HOST || (isProduction ? "0.0.0.0" : "127.0.0.1"),
    () => {

        console.log(
            "QMYY BARBER server running at " +
            `http://localhost:${PORT}`
        );

    }
);

}

start().catch(error => {
    console.error("QMYY BARBER startup failed:", error.message);
    process.exit(1);
});
