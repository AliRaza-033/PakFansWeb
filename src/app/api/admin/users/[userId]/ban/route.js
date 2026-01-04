// This file is deprecated and should not be used
// Ban functionality has been removed from the application
export async function POST() {
  return new Response(JSON.stringify({ error: 'This endpoint is no longer available' }), {
    status: 410,
    headers: { 'Content-Type': 'application/json' }
  });
}
      details: error.message 
    }, { status: 500 });
  }
}
