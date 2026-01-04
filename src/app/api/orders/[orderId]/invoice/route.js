import { NextResponse } from 'next/server';
import { Document, Page, Text, View, StyleSheet, pdf } from '@react-pdf/renderer';
import dbConnect from '@/lib/db';
import { Order } from '@/models/Order';
import { Account } from '@/models/Account';

const PRICE_PER_FAN = 11395;
const VENDOR = 'Ms Rafiq Engineering Industries Limited Royal Fans Gujrat';

// PDF Styles
const styles = StyleSheet.create({
  page: {
    padding: '72pt 40pt 40pt 40pt', // 3-inch top margin (72pt = 1 inch, so 216pt for 3 inches, but using 72 for letterhead space)
    fontSize: 10,
    fontFamily: 'Helvetica',
  },
  header: {
    marginBottom: 20,
    textAlign: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 12,
    color: '#666',
  },
  section: {
    marginBottom: 15,
  },
  row: {
    flexDirection: 'row',
    marginBottom: 5,
  },
  label: {
    width: '30%',
    fontWeight: 'bold',
  },
  value: {
    width: '70%',
  },
  table: {
    marginTop: 20,
    marginBottom: 20,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#f0f0f0',
    padding: 8,
    fontWeight: 'bold',
    borderBottom: '2pt solid #000',
  },
  tableRow: {
    flexDirection: 'row',
    padding: 8,
    borderBottom: '1pt solid #ccc',
  },
  tableCol1: {
    width: '10%',
  },
  tableCol2: {
    width: '35%',
  },
  tableCol3: {
    width: '15%',
  },
  tableCol4: {
    width: '15%',
  },
  tableCol5: {
    width: '15%',
  },
  tableCol6: {
    width: '10%',
    textAlign: 'right',
  },
  summary: {
    marginTop: 20,
    alignItems: 'flex-end',
  },
  summaryRow: {
    flexDirection: 'row',
    marginBottom: 5,
    width: '50%',
  },
  summaryLabel: {
    width: '60%',
    textAlign: 'right',
    paddingRight: 10,
  },
  summaryValue: {
    width: '40%',
    textAlign: 'right',
    fontWeight: 'bold',
  },
  totalRow: {
    flexDirection: 'row',
    marginTop: 10,
    paddingTop: 10,
    borderTop: '2pt solid #000',
    width: '50%',
  },
  footer: {
    position: 'absolute',
    bottom: 40,
    left: 40,
    right: 40,
    textAlign: 'center',
    fontSize: 8,
    color: '#666',
  },
});

// Invoice Document Component
const InvoiceDocument = ({ order, account }) => {
  const invoiceAmount = (order.orderInfo.qty * PRICE_PER_FAN) - (order.scrapAmount?.amount || 0);
  const fanTotal = order.orderInfo.qty * PRICE_PER_FAN;
  const scrapAdjustment = order.scrapAmount?.amount || 0;

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>INVOICE</Text>
          <Text style={styles.subtitle}>{VENDOR}</Text>
        </View>

        {/* Customer Information */}
        <View style={styles.section}>
          <Text style={{ fontSize: 14, fontWeight: 'bold', marginBottom: 10 }}>Customer Information</Text>
          <View style={styles.row}>
            <Text style={styles.label}>Name:</Text>
            <Text style={styles.value}>{order.applicant.name}</Text>
          </View>
          {order.applicant.fatherName && (
            <View style={styles.row}>
              <Text style={styles.label}>Father Name:</Text>
              <Text style={styles.value}>{order.applicant.fatherName}</Text>
            </View>
          )}
          {order.applicant.mobile && (
            <View style={styles.row}>
              <Text style={styles.label}>Mobile:</Text>
              <Text style={styles.value}>{order.applicant.mobile}</Text>
            </View>
          )}
          {order.applicant.cnic && (
            <View style={styles.row}>
              <Text style={styles.label}>CNIC:</Text>
              <Text style={styles.value}>{order.applicant.cnic}</Text>
            </View>
          )}
          {order.applicant.address && (
            <View style={styles.row}>
              <Text style={styles.label}>Address:</Text>
              <Text style={styles.value}>{order.applicant.address}</Text>
            </View>
          )}
        </View>

        {/* Order Details */}
        <View style={styles.section}>
          <Text style={{ fontSize: 14, fontWeight: 'bold', marginBottom: 10 }}>Order Details</Text>
          <View style={styles.row}>
            <Text style={styles.label}>Order ID:</Text>
            <Text style={styles.value}>{order.orderInfo.orderId}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Consumer No:</Text>
            <Text style={styles.value}>{order.orderInfo.consumerNo}</Text>
          </View>
          {order.orderInfo.electricityCompany && (
            <View style={styles.row}>
              <Text style={styles.label}>Electricity Company:</Text>
              <Text style={styles.value}>{order.orderInfo.electricityCompany}</Text>
            </View>
          )}
          {order.orderInfo.bankName && (
            <View style={styles.row}>
              <Text style={styles.label}>Bank Name:</Text>
              <Text style={styles.value}>{order.orderInfo.bankName}</Text>
            </View>
          )}
          {account && (
            <View style={styles.row}>
              <Text style={styles.label}>Account:</Text>
              <Text style={styles.value}>{account.name}</Text>
            </View>
          )}
          <View style={styles.row}>
            <Text style={styles.label}>Date:</Text>
            <Text style={styles.value}>{new Date().toLocaleDateString()}</Text>
          </View>
        </View>

        {/* Products Table */}
        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={styles.tableCol1}>Sr No</Text>
            <Text style={styles.tableCol2}>Product</Text>
            <Text style={styles.tableCol3}>Color</Text>
            <Text style={styles.tableCol4}>Qty</Text>
            <Text style={styles.tableCol5}>Unit Price</Text>
            <Text style={styles.tableCol6}>Total</Text>
          </View>
          <View style={styles.tableRow}>
            <Text style={styles.tableCol1}>1</Text>
            <Text style={styles.tableCol2}>{order.orderInfo.model || 'Designer Fan'}</Text>
            <Text style={styles.tableCol3}>{order.orderInfo.color || 'N/A'}</Text>
            <Text style={styles.tableCol4}>{order.orderInfo.qty}</Text>
            <Text style={styles.tableCol5}>₨{PRICE_PER_FAN.toLocaleString()}</Text>
            <Text style={styles.tableCol6}>₨{fanTotal.toLocaleString()}</Text>
          </View>
        </View>

        {/* Payment Summary */}
        <View style={styles.summary}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal:</Text>
            <Text style={styles.summaryValue}>₨{fanTotal.toLocaleString()}</Text>
          </View>
          {scrapAdjustment > 0 && (
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Old Fans Adjustment:</Text>
              <Text style={styles.summaryValue}>-₨{scrapAdjustment.toLocaleString()}</Text>
            </View>
          )}
          <View style={styles.totalRow}>
            <Text style={[styles.summaryLabel, { fontSize: 14 }]}>Total Payable:</Text>
            <Text style={[styles.summaryValue, { fontSize: 14 }]}>₨{invoiceAmount.toLocaleString()}</Text>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text>Thank you for your business!</Text>
          <Text style={{ marginTop: 5 }}>For any queries, please contact our customer service.</Text>
        </View>
      </Page>
    </Document>
  );
};

export async function GET(request, { params }) {
  try {
    await dbConnect();

    const { orderId } = await params;

    const order = await Order.findById(orderId).populate('account');

    if (!order) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      );
    }

    if (!order.workflow.installation) {
      return NextResponse.json(
        { error: 'Installation must be completed before generating invoice' },
        { status: 400 }
      );
    }

    // Generate PDF
    const invoiceDoc = <InvoiceDocument order={order} account={order.account} />;
    const pdfBuffer = await pdf(invoiceDoc).toBuffer();

    // Return PDF as downloadable file
    return new NextResponse(pdfBuffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="invoice-${order.orderInfo.orderId}.pdf"`,
      },
    });
  } catch (error) {
    console.error('Failed to generate invoice:', error);
    return NextResponse.json(
      { error: 'Failed to generate invoice' },
      { status: 500 }
    );
  }
}
