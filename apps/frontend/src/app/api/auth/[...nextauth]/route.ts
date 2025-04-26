import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

const handler = NextAuth({
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        username: { label: "username", type: "text", placeholder: "test@test.com" },
        codigoAplicacion: { label: "Gobernanza", type: "text", placeholder: "recruitment" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, req) {
        const res = await fetch(`http://loginunicoapi.cysonline.com.ar/login/ldap/username`, {
          method: "POST",
          body: JSON.stringify({
            username: credentials?.username,
            password: credentials?.password,
            codigoAplicacion: "recruitment", // ← fuerza esto acá
          }),
          headers: { "Content-Type": "application/json" },
        });

        const data = await res.json();
        console.log("🔐 Login result:", data);

        if (!res.ok || data.error) return null;

        return {
          id: data.usuario.id,
          name: `${data.usuario.nombre} ${data.usuario.apellido}`,
          email: data.usuario.mail,
          username: data.usuario.nombreDeUsuario,
          rol: data.usuario.rol,
          token: data.jwt,
        };
      },
    }),
  ],
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt", // ✅ NECESARIO
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.user = user; // guarda todo en el token
      }
      return token;
    },
    async session({ session, token }) {
      session.user = token.user as any; // lo pasa al session.user
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
});

export { handler as GET, handler as POST };
