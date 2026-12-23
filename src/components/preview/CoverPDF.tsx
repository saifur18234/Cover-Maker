"use client";

import {
  Document,
  Page,
  Text,
  View,
  Image,
  StyleSheet,
  pdf,
} from "@react-pdf/renderer";

export type PDFCoverData = {
  exam: string;
  college: string;
  department: string;
  courseName: string;
  courseCode: string;
  submittedTo: string;
  teacherDesignation: string;
  studentName: string;
  roll: string;
  registration: string;
  session: string;
  mobile: string;
};

type CoverPDFProps = {
  data: PDFCoverData;
  logo: string | null;
  template: string;
};

const styles = StyleSheet.create({
  page: {
    padding: 42,
    backgroundColor: "#ffffff",
    fontFamily: "Helvetica",
  },
  classic: {
    borderWidth: 5,
    // @react-pdf/renderer only supports dashed | dotted | solid borders.
    borderStyle: "solid",
    borderColor: "#222222",
    padding: 25,
    height: "100%",
  },
  elegant: {
    borderWidth: 3,
    borderColor: "#bfdbfe",
    padding: 25,
    height: "100%",
  },
  minimal: {
    borderWidth: 1,
    borderColor: "#e5e7eb",
    padding: 25,
    height: "100%",
  },
  minimalist: {
    padding: 30,
    height: "100%",
  },
  logoLarge: {
    width: 132,
    height: 132,
  },
  minimalistCollege: {
    fontSize: 23,
    fontWeight: "bold",
    textAlign: "center",
    textTransform: "uppercase",
    letterSpacing: 0.6,
    color: "#111827",
  },
  minimalistDepartment: {
    fontSize: 12,
    textAlign: "center",
    textTransform: "uppercase",
    letterSpacing: 1.4,
    marginTop: 8,
    color: "#4b5563",
  },
  minimalistRule: {
    width: 72,
    height: 3,
    backgroundColor: "#059669",
    alignSelf: "center",
    marginVertical: 20,
  },
  minimalistLabel: {
    fontSize: 10,
    textAlign: "center",
    textTransform: "uppercase",
    letterSpacing: 2,
    color: "#6b7280",
  },
  minimalistExam: {
    fontSize: 15,
    fontWeight: "bold",
    textAlign: "center",
    marginTop: 8,
    color: "#1f2937",
  },
  minimalistCourse: {
    fontSize: 17,
    fontWeight: "bold",
    textAlign: "center",
    marginTop: 26,
    color: "#111827",
  },
  minimalistCourseCode: {
    fontSize: 12,
    textAlign: "center",
    marginTop: 6,
    color: "#4b5563",
  },
  minimalistColumns: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 44,
  },
  minimalistColumn: {
    flex: 1,
  },
  minimalistColumnRight: {
    flex: 1,
    marginLeft: 36,
  },
  minimalistSectionTitle: {
    fontSize: 10,
    textTransform: "uppercase",
    letterSpacing: 1.6,
    color: "#6b7280",
  },
  minimalistName: {
    fontSize: 13,
    fontWeight: "bold",
    marginTop: 8,
    color: "#111827",
  },
  minimalistDesignation: {
    fontSize: 11,
    fontStyle: "italic",
    lineHeight: 1.6,
    marginTop: 3,
    color: "#374151",
  },
  minimalistDetail: {
    fontSize: 11,
    lineHeight: 1.6,
    marginTop: 3,
    color: "#374151",
  },
  college: {
    fontSize: 17,
    fontWeight: "bold",
    textAlign: "center",
    textTransform: "uppercase",
    marginTop: 12,
  },
  department: {
    fontSize: 11,
    textAlign: "center",
    marginTop: 8,
    color: "#555555",
  },
  logo: {
    width: 85,
    height: 85,
    objectFit: "contain",
    alignSelf: "center",
    marginTop: 30,
    marginBottom: 25,
  },
  noLogo: {
    width: 70,
    height: 70,
    alignSelf: "center",
    marginTop: 30,
    marginBottom: 25,
    borderWidth: 1,
    borderColor: "#dddddd",
    borderRadius: 35,
    justifyContent: "center",
    alignItems: "center",
  },
  noLogoText: {
    fontSize: 24,
    color: "#777777",
  },
  heading: {
    fontSize: 17,
    fontWeight: "bold",
    textAlign: "center",
    marginTop: 5,
  },
  exam: {
    fontSize: 11,
    textAlign: "center",
    marginTop: 10,
  },
  details: {
    marginTop: 35,
    gap: 12,
  },
  detailText: {
    fontSize: 11,
    lineHeight: 1.5,
  },
  submitted: {
    marginTop: 35,
    alignItems: "center",
  },
  submittedTitle: {
    fontSize: 12,
    fontWeight: "bold",
    marginBottom: 12,
  },
  teacherName: {
    fontSize: 11,
    fontWeight: "bold",
    textAlign: "center",
    lineHeight: 1.6,
  },
  teacherDesignation: {
    fontSize: 11,
    fontStyle: "italic",
    textAlign: "center",
    lineHeight: 1.6,
  },
  student: {
    marginTop: 35,
  },
  studentTitle: {
    fontSize: 12,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 15,
  },
});

export function CoverDocument({ data, logo, template }: CoverPDFProps) {
  return (
    <Document
      title="Academic Cover Page"
      author="CoverMaker"
      subject="Academic Practical and Assignment Cover"
    >
      <Page size="A4" style={styles.page}>
        {template === "minimalist" ? (
          <View style={styles.minimalist}>
            <Text style={styles.minimalistCollege}>
              {data.college || "College Name"}
            </Text>
            <Text style={styles.minimalistDepartment}>
              {data.department || "Department"}
            </Text>
            <View style={styles.minimalistRule} />
            <Text style={styles.minimalistLabel}>
              Practical / Assignment
            </Text>
            <Text style={styles.minimalistExam}>{data.exam}</Text>

            <Text style={styles.minimalistCourse}>
              {data.courseName || "Course Name"}
            </Text>
            {data.courseCode ? (
              <Text style={styles.minimalistCourseCode}>
                Course Code: {data.courseCode}
              </Text>
            ) : null}

            <View style={styles.minimalistColumns}>
              <View style={styles.minimalistColumn}>
                <Text style={styles.minimalistSectionTitle}>Submitted To</Text>
                <Text style={styles.minimalistName}>
                  {data.submittedTo || "Teacher Name"}
                </Text>
                {data.teacherDesignation ? (
                  <Text style={styles.minimalistDesignation}>
                    {data.teacherDesignation}
                  </Text>
                ) : null}
              </View>
              <View style={styles.minimalistColumnRight}>
                <Text style={styles.minimalistSectionTitle}>Submitted By</Text>
                <Text style={styles.minimalistName}>
                  {data.studentName || "Student Name"}
                </Text>
                <Text style={styles.minimalistDetail}>
                  Roll: {data.roll || "__________"}
                </Text>
                <Text style={styles.minimalistDetail}>
                  Registration: {data.registration || "__________"}
                </Text>
                <Text style={styles.minimalistDetail}>
                  Session: {data.session || "__________"}
                </Text>
                {data.mobile ? (
                  <Text style={styles.minimalistDetail}>
                    Mobile: {data.mobile}
                  </Text>
                ) : null}
              </View>
            </View>
          </View>
        ) : (
        <View
          style={[
            styles[template as "classic" | "elegant" | "minimal"],
            {
              borderColor: template === "elegant" ? "#2563eb" : "#222222",
            },
          ]}
        >
          <Text style={styles.college}>{data.college || "College Name"}</Text>

          <Text style={styles.department}>
            {data.department || "Department"}
          </Text>

          {logo ? (
            <Image
              src={logo}
              style={
                template === "classic"
                  ? [styles.logo, styles.logoLarge]
                  : styles.logo
              }
            />
          ) : (
            <View style={styles.noLogo}>
              <Text style={styles.noLogoText}>CM</Text>
            </View>
          )}

          <Text style={styles.heading}>PRACTICAL / ASSIGNMENT</Text>

          <Text style={styles.exam}>{data.exam}</Text>

          <View style={styles.details}>
            <Text style={styles.detailText}>
              Course Name: {data.courseName || "__________"}
            </Text>
            <Text style={styles.detailText}>
              Course Code: {data.courseCode || "__________"}
            </Text>
          </View>

          <View style={styles.submitted}>
            <Text style={styles.submittedTitle}>Submitted To:</Text>
            <Text style={styles.teacherName}>
              {data.submittedTo || "Teacher Name"}
            </Text>
            <Text style={styles.teacherDesignation}>
              {data.teacherDesignation}
            </Text>
          </View>

          <View style={styles.student}>
            <Text style={styles.studentTitle}>Submitted By:</Text>

            <View style={styles.details}>
              <Text style={styles.detailText}>
                Student&apos;s Name: {data.studentName || "__________"}
              </Text>
              <Text style={styles.detailText}>
                Roll No: {data.roll || "__________"}
              </Text>
              <Text style={styles.detailText}>
                Registration No: {data.registration || "__________"}
              </Text>
              <Text style={styles.detailText}>
                Session: {data.session || "__________"}
              </Text>
              <Text style={styles.detailText}>
                Mobile: {data.mobile || "__________"}
              </Text>
            </View>
          </View>
        </View>
        )}
      </Page>
    </Document>
  );
}

/**
 * Database-shaped cover fields (Cover model / Generation coverData).
 * All fields optional so partial records (e.g. list projections) still map.
 */
export type CoverRecordLike = {
  examTitle?: string | null;
  institutionName?: string | null;
  department?: string | null;
  courseName?: string | null;
  courseCode?: string | null;
  submittedTo?: string | null;
  teacherDesignation?: string | null;
  studentName?: string | null;
  roll?: string | null;
  registration?: string | null;
  session?: string | null;
  mobile?: string | null;
};

/** Maps a saved cover record to the PDF component's field names. */
export function mapCoverRecordToPdfData(cover: CoverRecordLike): PDFCoverData {
  return {
    exam: cover.examTitle ?? "",
    college: cover.institutionName ?? "",
    department: cover.department ?? "",
    courseName: cover.courseName ?? "",
    courseCode: cover.courseCode ?? "",
    submittedTo: cover.submittedTo ?? "",
    teacherDesignation: cover.teacherDesignation ?? "",
    studentName: cover.studentName ?? "",
    roll: cover.roll ?? "",
    registration: cover.registration ?? "",
    session: cover.session ?? "",
    mobile: cover.mobile ?? "",
  };
}

/** Builds the cover PDF in memory (no file is stored anywhere). */
export async function buildCoverPDFBlob(
  data: PDFCoverData,
  logo: string | null,
  template: string,
): Promise<Blob> {
  return pdf(
    <CoverDocument data={data} logo={logo} template={template} />,
  ).toBlob();
}

export async function downloadCoverPDF(
  data: PDFCoverData,
  logo: string | null,
  template: string,
) {
  const blob = await buildCoverPDFBlob(data, logo, template);

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "academic-cover-page.pdf";

  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
