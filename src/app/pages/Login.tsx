import { useState } from "react";
import { useNavigate } from "react-router";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { useUser, generateStudentId } from "../context/UserContext";
import { GraduationCap, BookOpen, Book, Award, Users, Lightbulb, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "../components/ui/alert";
import logo from "../../assets/logo.jpg";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth, db } from "../../firebase";
import { collection, doc, getDoc, limit, query, getDocs, setDoc, where } from "firebase/firestore";

export function Login() {
  const [studentEmail, setStudentEmail] = useState("");
  const [studentPassword, setStudentPassword] = useState("");
  const [teacherEmail, setTeacherEmail] = useState("");
  const [teacherPassword, setTeacherPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { setUser } = useUser();
  const navigate = useNavigate();

  const getOrCreateUserProfile = async (
    uid: string,
    email: string,
    requestedRole: "student" | "teacher",
    fallbackName: string,
  ) => {
    const userRef = doc(db, "users", uid);
    const userDoc = await getDoc(userRef);

    if (userDoc.exists()) {
      return userDoc.data();
    }

    const legacyQuery = query(
      collection(db, "users"),
      where("email", "==", email),
      limit(1),
    );
    const legacySnapshot = await getDocs(legacyQuery);

    if (!legacySnapshot.empty) {
      const legacyData = legacySnapshot.docs[0].data();
      await setDoc(
        userRef,
        {
          ...legacyData,
          email,
          role: legacyData.role || requestedRole,
          name: legacyData.name || fallbackName,
          ...(legacyData.role === "teacher" || requestedRole === "teacher"
            ? { linkedStudents: legacyData.linkedStudents || [] }
            : { uniqueId: legacyData.uniqueId || generateStudentId() }),
        },
        { merge: true },
      );

      return {
        ...legacyData,
        email,
        role: legacyData.role || requestedRole,
        name: legacyData.name || fallbackName,
      };
    }

    const newProfile =
      requestedRole === "teacher"
        ? {
            email,
            role: "teacher" as const,
            name: fallbackName,
            linkedStudents: [],
          }
        : {
            email,
            role: "student" as const,
            name: fallbackName,
            uniqueId: generateStudentId(),
          };

    await setDoc(userRef, newProfile);
    return newProfile;
  };

  const handleStudentLogin = async () => {
    setError("");
    setLoading(true);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, studentEmail, studentPassword);
      const user = userCredential.user;

      const userData = await getOrCreateUserProfile(
        user.uid,
        user.email || studentEmail,
        "student",
        user.displayName || "Student",
      );

      if (userData.role === "student") {
        const userObj = {
          id: user.uid,
          uniqueId: userData.uniqueId || generateStudentId(),
          name: userData.name || user.displayName || "Student",
          email: user.email!,
          role: "student" as const,
          avatar: user.photoURL || "https://api.dicebear.com/7.x/avataaars/svg?seed=" + user.uid,
        };
        setUser(userObj);
        navigate("/student-dashboard");
      } else {
        setError("This account is not registered as a student.");
      }
    } catch (error: any) {
      setError(error.message || "Login failed. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  const handleTeacherLogin = async () => {
    setError("");
    setLoading(true);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, teacherEmail, teacherPassword);
      const user = userCredential.user;

      const userData = await getOrCreateUserProfile(
        user.uid,
        user.email || teacherEmail,
        "teacher",
        user.displayName || "Teacher",
      );

      if (userData.role === "teacher") {
        const userObj = {
          id: user.uid,
          name: userData.name || user.displayName || "Teacher",
          email: user.email!,
          role: "teacher" as const,
          avatar: user.photoURL || "https://images.unsplash.com/photo-1758685848426-fcff62c9fd64?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=200",
          linkedStudents: userData.linkedStudents || [],
        };
        setUser(userObj);
        navigate("/teacher-dashboard");
      } else {
        setError("This account is not registered as a teacher.");
      }
    } catch (error: any) {
      setError(error.message || "Login failed. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      
      {/* LEFT SIDE */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-[#4B2EFF] to-[#9D7CFF] p-12 items-center justify-center relative overflow-hidden">
        
        {/* Background Glow */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-20 left-20 w-72 h-72 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-white rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 left-1/4 w-64 h-64 bg-white rounded-full blur-3xl"></div>
        </div>

        {/* Floating Icons */}
        <div className="absolute inset-0 opacity-10">
          <GraduationCap className="absolute top-20 right-24 w-16 h-16 text-white animate-pulse" />
          <Book className="absolute bottom-32 left-16 w-12 h-12 text-white animate-pulse" />
          <Award className="absolute top-1/3 left-12 w-14 h-14 text-white animate-pulse" />
          <Users className="absolute bottom-1/4 right-16 w-16 h-16 text-white animate-pulse" />
          <Lightbulb className="absolute top-2/3 right-32 w-12 h-12 text-white animate-pulse" />
        </div>

        <div className="relative z-10 text-white max-w-lg flex flex-col justify-center h-full">
          <div className="backdrop-blur-md bg-white/10 rounded-3xl p-8 border border-white/20 shadow-2xl">

            {/* Title */}
            <div className="flex items-center justify-center gap-3 mb-8">
              <GraduationCap className="w-14 h-14" />
              <h1 className="text-4xl font-bold">FSAD-PS35</h1>
            </div>

            <div className="text-center mb-6">
              <h2 className="text-5xl font-bold mb-4 leading-tight">
                Student Group <br />
                Project Management
              </h2>
              <p className="text-xl text-white/90">
                Collaborate seamlessly, track progress effortlessly, and achieve academic excellence together.
              </p>
            </div>

            {/* LOGO IMAGE */}
            <div className="flex items-center justify-center mt-8">
              <div className="bg-white rounded-3xl p-8 shadow-2xl border-4 border-white/30">
                <img
                  src={logo}
                  alt="University Logo"
                  className="w-64 h-64 object-contain"
                />
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* RIGHT SIDE */}
      <div className="flex-1 flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-md">

          {/* logo shown on smaller screens when left-side is hidden */}
          <div className="flex justify-center mb-8 lg:hidden">
            <img
              src={logo}
              alt="KLU Logo"
              className="w-32 h-32 object-contain"
            />
          </div>

          <div className="text-center mb-8">
            <h2 className="text-3xl mb-2">Welcome Back</h2>
            <p className="text-gray-600">
              Sign in to your account to continue
            </p>
          </div>

          {error && (
            <Alert variant="destructive" className="mb-6">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Tabs defaultValue="student" className="w-full">

            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="student" className="flex items-center gap-2">
                <BookOpen className="w-4 h-4" />
                Student
              </TabsTrigger>
              <TabsTrigger value="teacher" className="flex items-center gap-2">
                <GraduationCap className="w-4 h-4" />
                Teacher
              </TabsTrigger>
            </TabsList>

            {/* STUDENT LOGIN */}
            <TabsContent value="student">
              <Card>
                <CardHeader>
                  <CardTitle>Student Login</CardTitle>
                  <CardDescription>
                    Access your projects and collaborate with your team
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-4">
                  <div className="bg-blue-50 p-3 rounded-lg text-sm text-blue-700 mb-4">
                    Enter your student email and password to sign in.
                  </div>
                  <Input
                    type="email"
                    placeholder="Student Email"
                    value={studentEmail}
                    onChange={(e) => setStudentEmail(e.target.value)}
                  />
                  <Input
                    type="password"
                    placeholder="Password"
                    value={studentPassword}
                    onChange={(e) => setStudentPassword(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleStudentLogin()}
                  />
                  <Button
                    className="w-full"
                    onClick={handleStudentLogin}
                    disabled={loading}
                  >
                    {loading ? "Signing In..." : "Sign In as Student"}
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            {/* TEACHER LOGIN */}
            <TabsContent value="teacher">
              <Card>
                <CardHeader>
                  <CardTitle>Teacher Login</CardTitle>
                  <CardDescription>
                    Manage projects and monitor student progress
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-4">
                  <div className="bg-blue-50 p-3 rounded-lg text-sm text-blue-700 mb-4">
                    Enter your teacher email and password to sign in.
                  </div>
                  <Input
                    type="email"
                    placeholder="Teacher Email"
                    value={teacherEmail}
                    onChange={(e) => setTeacherEmail(e.target.value)}
                  />
                  <Input
                    type="password"
                    placeholder="Password"
                    value={teacherPassword}
                    onChange={(e) => setTeacherPassword(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleTeacherLogin()}
                  />
                  <Button
                    className="w-full"
                    onClick={handleTeacherLogin}
                    disabled={loading}
                  >
                    {loading ? "Signing In..." : "Sign In as Teacher"}
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

          </Tabs>
        </div>
      </div>
    </div>
  );
}
