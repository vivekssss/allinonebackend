import { NextRequest } from 'next/server';
import connectDB from '@/lib/mongodb';
import DeviceDiagnostic from '@/models/DeviceDiagnostic';
import { getAuthFromRequest, unauthorizedResponse } from '@/lib/auth';

// POST /api/diagnostics — Save diagnostic scan results
export async function POST(req: NextRequest) {
  try {
    const auth = getAuthFromRequest(req);
    if (!auth) return unauthorizedResponse();

    await connectDB();

    const { components } = await req.json();

    if (!Array.isArray(components)) {
      return Response.json({ error: 'components must be an array' }, { status: 400 });
    }

    const results = [];
    for (const comp of components) {
      const result = await DeviceDiagnostic.findOneAndUpdate(
        { userId: auth.userId, componentType: comp.componentType },
        {
          userId: auth.userId,
          componentType: comp.componentType,
          componentName: comp.componentName || comp.componentType,
          status: comp.status || 'unknown',
          healthPercent: comp.healthPercent ?? 100,
          description: comp.description || '',
          details: comp.details || {},
          recommendations: comp.recommendations || [],
          lastChecked: new Date(),
        },
        { upsert: true, new: true }
      );
      results.push(result);
    }

    // Calculate overall device health
    const allComponents = await DeviceDiagnostic.find({ userId: auth.userId }).lean();
    const overallHealth = allComponents.length > 0
      ? Math.round(allComponents.reduce((acc, c) => acc + c.healthPercent, 0) / allComponents.length)
      : 100;

    const criticalCount = allComponents.filter(c => c.status === 'critical' || c.status === 'failed').length;
    const warningCount = allComponents.filter(c => c.status === 'warning').length;
    const healthyCount = allComponents.filter(c => c.status === 'healthy').length;

    return Response.json({
      message: 'Diagnostic scan saved',
      componentsScanned: results.length,
      overallHealth,
      summary: { critical: criticalCount, warning: warningCount, healthy: healthyCount },
    }, { status: 201 });
  } catch (error: any) {
    console.error('Diagnostics POST error:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// GET /api/diagnostics — Get latest diagnostic data
export async function GET(req: NextRequest) {
  try {
    const auth = getAuthFromRequest(req);
    if (!auth) return unauthorizedResponse();

    await connectDB();

    const { searchParams } = new URL(req.url);
    const componentType = searchParams.get('type');

    const query: any = { userId: auth.userId };
    if (componentType) query.componentType = componentType;

    const components = await DeviceDiagnostic.find(query)
      .sort({ lastChecked: -1 })
      .lean();

    // Overall device health summary
    const overallHealth = components.length > 0
      ? Math.round(components.reduce((acc, c) => acc + c.healthPercent, 0) / components.length)
      : 100;

    const criticalIssues = components.filter(c => c.status === 'critical' || c.status === 'failed');
    const warnings = components.filter(c => c.status === 'warning');
    const healthy = components.filter(c => c.status === 'healthy');

    const deviceGrade = overallHealth >= 90 ? 'A+' : overallHealth >= 80 ? 'A' : overallHealth >= 70 ? 'B' : overallHealth >= 60 ? 'C' : 'D';

    // Compile all recommendations
    const allRecommendations = components
      .filter(c => c.recommendations && c.recommendations.length > 0)
      .flatMap(c => c.recommendations.map((r: string) => ({
        component: c.componentName,
        componentType: c.componentType,
        recommendation: r,
        status: c.status,
      })));

    return Response.json({
      components,
      overallHealth,
      deviceGrade,
      summary: {
        total: components.length,
        healthy: healthy.length,
        warnings: warnings.length,
        critical: criticalIssues.length,
      },
      criticalIssues,
      recommendations: allRecommendations,
    });
  } catch (error: any) {
    console.error('Diagnostics GET error:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}
