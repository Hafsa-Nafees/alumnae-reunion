// import { NextResponse } from "next/server";

// import { adminFirestore } from "@/lib/firebase-admin";

// export async function GET() {
//   const testReference = adminFirestore
//     .collection("_systemTests")
//     .doc("firebase-admin-connection");

//   try {
//     await testReference.set({
//       message: "Firebase Admin SDK connected successfully.",
//       testedAt: new Date().toISOString(),
//     });

//     const testSnapshot = await testReference.get();
//     const testData = testSnapshot.data();

//     await testReference.delete();

//     return NextResponse.json({
//       success: true,
//       message: testData?.message,
//     });
//   } catch (error) {
//     console.error("Firebase Admin connection test failed:", error);

//     return NextResponse.json(
//       {
//         success: false,
//         message: "Firebase Admin connection test failed.",
//       },
//       {
//         status: 500,
//       },
//     );
//   }
// }
