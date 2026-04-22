import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import User from "../models/user.model.js";

console.log("Checking ID:", process.env.GOOGLE_CLIENT_ID);

passport.use(
	
	new GoogleStrategy(
		{
			clientID: process.env.GOOGLE_CLIENT_ID,
			clientSecret: process.env.GOOGLE_CLIENT_SECRET,
			callbackURL: "/api/v1/auth/google/callback",
		},
		async (accessToken, refreshToken, profile, done) => {
			try {
				let user = await User.findOne({ email: profile.emails[0].value });

				if (!user) {
					user = await User.create({
						name: profile.displayName,
						email: profile.emails[0].value,
						username: profile.emails[0].value.split("@")[0] + Math.floor(Math.random() * 1000),
						password: Math.random().toString(36).slice(-8),
						profilePicture: profile.photos[0]?.value || "",
					});
				}

				done(null, user);
			} catch (error) {
				done(error, null);
			}
		}
	)
);

passport.serializeUser((user, done) => {
	done(null, user._id);
});

passport.deserializeUser(async (id, done) => {
	try {
		const user = await User.findById(id);
		done(null, user);
	} catch (error) {
		done(error, null);
	}
});

export default passport;
